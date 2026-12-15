"""RAG: trích dẫn phải nằm trong tập đã truy xuất và tồn tại trong CSDL; không có căn cứ thì từ chối; giới hạn lượt ở server."""

from app.ai import rag
from app.ai.llm import LLMResult
from app.db.session import SessionLocal
from tests.conftest import auth, register


class FakeLLM:
    name = "fake"

    def __init__(self, data):
        self.data = data

    def complete_json(self, system, user, max_tokens=1200, temperature=0.1):
        assert "<du_lieu_nguoi_dung" in user and "[U1]" in user  # chỉ gửi đoạn đã truy xuất, câu hỏi bọc làm dữ liệu
        return LLMResult(self.data, "fake", 10, 10)


def test_citations_are_validated(monkeypatch):
    monkeypatch.setattr(
        rag,
        "get_llm",
        lambda: FakeLLM({"answer": "Tiền cọc được trả lại [U1]. Bịa [U99].", "citations": ["U1", "U99", "X"], "follow_ups": ["a"]}),
    )
    with SessionLocal() as db:
        a = rag.ask(db, "tiền đặt cọc thuê nhà có được trả lại không")
    assert a.source == "rag" and a.grounded
    assert [c.unit_id for c in a.citations] and all(c.unit_id.startswith("test-van-ban:") for c in a.citations)
    assert "U99" not in a.text and "[1]" in a.text


def test_refuse_when_llm_cites_nothing_valid(monkeypatch):
    monkeypatch.setattr(rag, "get_llm", lambda: FakeLLM({"answer": "Theo Điều 999 Bộ luật X...", "citations": ["U42"]}))
    with SessionLocal() as db:
        a = rag.ask(db, "tiền đặt cọc thuê nhà")
    assert a.source == "refused" and a.citations == [] and "Chưa tìm thấy căn cứ" in a.text


def test_refuse_when_no_basis():
    with SessionLocal() as db:
        a = rag.ask(db, "quy trình phóng tàu vũ trụ lên sao hoả")
    assert a.source == "refused" and not a.citations


def test_extractive_fallback_without_llm():
    with SessionLocal() as db:
        a = rag.ask(db, "đặt cọc thuê nhà")
    assert a.source == "extractive" and a.citations and all(c.url.startswith("/van-ban/xem/test-van-ban#dieu-") for c in a.citations)


def test_chat_quota_free_is_10(client):
    h = {"X-Client-Id": "khach-quota"}
    for i in range(10):
        r = client.post("/chat", json={"question": "đặt cọc thuê nhà"}, headers=h)
        assert r.status_code == 200, r.text
        from app.core import ratelimit

        ratelimit.reset()
    assert client.post("/chat", json={"question": "đặt cọc"}, headers=h).status_code == 429


def test_chat_rate_limit(client):
    h = auth(register(client, "rl@vnelaw.test")["token"])
    codes = [client.post("/chat", json={"question": "thử việc"}, headers=h).status_code for _ in range(10)]
    assert 429 in codes


def test_question_length_limit(client):
    assert client.post("/chat", json={"question": "a" * 1001}).status_code == 422


def test_documents_real_and_detail(client):
    docs = client.get("/documents").json()
    real = [d for d in docs if not d["sample"]]
    assert any(d["id"] == "test-van-ban" for d in real)
    detail = client.get("/documents/test-van-ban").json()
    assert detail["articles"][0]["units"][0]["id"] == "test-van-ban:d1:k1"


def test_llm_retries_then_falls_back_on_disconnect(monkeypatch):
    import httpx

    from app.ai import llm

    calls = []

    def boom(*a, **k):
        calls.append(1)
        raise httpx.RemoteProtocolError("Server disconnected")

    monkeypatch.setattr(llm.httpx, "post", boom)
    monkeypatch.setattr(llm.OpenAICompatibleProvider, "_sleep", staticmethod(lambda *a: None))
    p = llm.OpenAICompatibleProvider("groq", "https://x.invalid", "k", "m", 5, 2)
    try:
        p.complete_json("s", "u")
        raise AssertionError("phải báo LLMUnavailable")
    except llm.LLMUnavailable as exc:
        assert exc.overloaded and len(calls) == 3


def test_query_expansion_maps_everyday_words_to_legal_terms():
    from app.legal.search import expand

    assert "nghi hang nam" in expand("Tôi được nghỉ phép năm mấy ngày?")
    assert "don phuong cham dut" in expand("Muốn nghỉ việc phải báo trước bao lâu?")
    assert expand("Giá thuê tài sản do ai quyết định?") == "Giá thuê tài sản do ai quyết định?"


def test_clean_out_replaces_characters_fonts_cannot_show():
    assert rag.clean_out("từ 12‑36 tháng nay") == "từ 12-36 tháng nay"


def test_summary_sections_use_fixed_labels(monkeypatch):
    class SumLLM:
        name = "fake"

        def complete_json(self, system, user, max_tokens=1200, temperature=0.1):
            data = {
                "kind": "Hợp đồng dịch vụ",
                "sections": {"doi_tuong": "Bên A và Bên B", "chi_phi": "20 triệu", "thoi_han": "Không đề cập"},
                "flags": [],
            }
            return LLMResult(data, "fake", 1, 1)

    monkeypatch.setattr(rag, "get_llm", lambda: SumLLM())
    out = rag.summarize_text(SessionLocal(), "Hợp đồng dịch vụ thiết kế")
    labels = [s["label"] for s in out["sections"]]
    assert labels == ["Đối tượng", "Chi phí", "Thời hạn"]


def test_split_clauses_keeps_body_when_on_same_line_as_article_number():
    from app.contracts.extractor import split_clauses

    out = split_clauses(
        "HỢP ĐỒNG\nĐiều 1. Thời hạn thuê từ ngày 01/01/2027 đến ngày 31/12/2027.\nĐiều 2. Đặt cọc\nBên B đặt cọc 10.000.000 đồng."
    )
    assert out[0]["title"] == "Điều 1" and out[0]["text"].startswith("Thời hạn thuê")
    assert out[1]["title"] == "Điều 2. Đặt cọc" and "10.000.000" in out[1]["text"]
