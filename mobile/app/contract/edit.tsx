import { useLocalSearchParams, useRouter } from "expo-router";
import Screen from "../../src/components/Screen";
import Upgrade from "../../src/components/Upgrade";
import ContractForm from "../../src/components/ContractForm";
import { Button, Empty } from "../../src/components/ui";
import { canUse } from "../../src/shared/config/plans";
import { useApp } from "../../src/shared/state/context";

export default function EditContract() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const router = useRouter();
  const c = app.contracts.find((x) => x.id === id);
  if (!canUse(app.plan, "myContracts")) return <Screen title="Chỉnh sửa"><Upgrade title="Quản lý hợp đồng là tính năng Premium" desc="Nâng cấp để chỉnh sửa hợp đồng." /></Screen>;
  if (!c) return <Screen title="Chỉnh sửa"><Empty icon="search_off" title="Không tìm thấy hợp đồng" action={<Button title="Về danh sách" onPress={() => router.replace("/my-contracts")} />} /></Screen>;
  return (
    <Screen title="Chỉnh sửa hợp đồng">
      <ContractForm initial={c} submitLabel="Lưu thay đổi" onCancel={() => router.back()} onSubmit={(n) => { app.updateContract(c.id, { ...n, sample: c.sample }); router.replace(`/contract/${c.id}` as never); }} />
    </Screen>
  );
}
