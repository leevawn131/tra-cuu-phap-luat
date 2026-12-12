(() => {
  const routes = {
    home: "trang_ch_c_ng_tra_c_u_ph_p_lu_t_desktop",
    lookup: "giao_di_n_ch_c_n_ng_tra_c_u_h_p_ng",
    contracts: "kho_h_p_ng_m_u_bi_u_m_u_chu_n_desktop",
    documents: "danh_m_c_v_n_b_n_ph_p_lu_t_so_s_nh_hi_u_l_c",
    assistant: "chatbot_ph_p_l_h_i_p_ph_p_lu_t_desktop",
    news: "tin_t_c_ph_bi_n_ph_p_lu_t_desktop",
    mobileNews: "tin_t_c_ph_bi_n_ph_p_lu_t_mobile",
    lawyer: "h_i_p_v_i_lu_t_s_desktop",
    procedure: "h_ng_d_n_th_t_c_h_nh_ch_nh_mobile",
    calculator: "c_ng_c_t_nh_thu_l_ph_t_ng",
    guide: "c_m_nang_h_ng_d_n_tra_c_u_h_p_ng",
    utilities: "trung_t_m_ti_n_ch_d_ch_v_ph_p_l_s",
    profile: "qu_n_l_h_s_c_nh_n_v_gi_y_t_s_mobile",
  };
  const desktopFeatureFolders = new Set([
    routes.utilities,
    routes.documents,
    routes.procedure,
    routes.calculator,
    routes.guide,
  ]);
  const mobileFolders = new Set([
    "giao_di_n_ch_nh_khi_v_o_app",
    "tin_t_c_ph_bi_n_ph_p_lu_t_mobile",
    "tr_l_ai_h_i_p_ph_p_lu_t_24_7_mobile",
    "k_t_n_i_t_l_ch_t_v_n_lu_t_s_mobile",
    "x_c_nh_n_t_l_ch_thanh_to_n_t_v_n_lu_t_s",
    "phi_n_t_v_n_video_call_tr_c_tuy_n_v_i_lu_t_s",
    "bi_n_b_n_t_m_t_t_ph_p_l_s_sau_phi_n_t_v_n",
    "qu_n_l_h_s_c_nh_n_v_gi_y_t_s_mobile",
    "f7_b_o_m_t_che_th_ng_tin_nh_y_c_m_mobile",
  ]);

  const normalize = (value) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("vi")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();

  function routeFor(label) {
    const text = normalize(label);
    const exactRoutes = {
      "trang chu": routes.home,
      "tra cuu hop dong": routes.lookup,
      "hop dong mau": routes.contracts,
      "van ban phap luat": routes.documents,
      "luat moi": routes.documents,
      "an le va nghi quyet": routes.documents,
      "ai phap luat": routes.assistant,
      "tro ly phap luat": routes.assistant,
      "ho tro phap ly": routes.lawyer,
      "tin tuc": location.pathname.includes("_mobile") ? routes.mobileNews : routes.news,
      "thu tuc": routes.procedure,
      "thu tuc hanh chinh": routes.procedure,
      "tinh thue": routes.calculator,
      "tinh thue va le phi": routes.calculator,
      "le phi": routes.calculator,
      "huong dan tra cuu": routes.guide,
      "huong dan tra cuu ho so dinh danh": routes.guide,
      "cam nang tra cuu hop dong": routes.guide,
      "tien ich": routes.utilities,
      "trung tam tien ich": routes.utilities,
      "ca nhan": routes.profile,
      "ho so ca nhan": routes.profile,
    };
    if (exactRoutes[text]) return exactRoutes[text];
    if (text === "tra cuu" || text === "tra cuu phap luat") return routes.lookup;
    return null;
  }

  const activeMobileFolder = [...mobileFolders].find((folder) =>
    location.pathname.includes(folder),
  );
  if (activeMobileFolder) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "../assets/mobile-pages.css";
    document.head.appendChild(stylesheet);
    document.body.classList.add("mobile-app-page");
    const shell = document.body.firstElementChild;
    if (shell) shell.classList.add("mobile-app-shell");
  }

  const backButton = [...document.querySelectorAll("button")].find((button) =>
    normalize(button.getAttribute("aria-label") || button.textContent).includes(
      "quay lai",
    ),
  );
  if (backButton) {
    backButton.addEventListener("click", () => {
      if (document.referrer.startsWith(location.origin)) {
        history.back();
      } else {
        location.href = `../${routes.home}/code.html`;
      }
    });
  }

  document.querySelectorAll('a[href="#"]').forEach((link) => {
    const route = routeFor(link.textContent || link.getAttribute("aria-label") || "");
    if (route) link.href = `../${route}/code.html`;
  });

  const activeFeature = [...desktopFeatureFolders].find((folder) =>
    location.pathname.includes(folder),
  );
  if (activeFeature) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "../assets/desktop-features.css";
    document.head.appendChild(stylesheet);
    document.body.classList.add("feature-web-page");
    const shell = document.body.firstElementChild;
    if (shell) shell.classList.add("feature-page-shell");

    const featureLinks = [
      ["Trang chủ", routes.home],
      ["Tiện ích", routes.utilities],
      ["Văn bản pháp luật", routes.documents],
      ["Thủ tục hành chính", routes.procedure],
      ["Tính thuế & lệ phí", routes.calculator],
      ["Hướng dẫn tra cứu", routes.guide],
    ];
    let sidebar;
    const updateFeatureSidebar = () => {
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      if (!desktop) {
        sidebar?.remove();
        sidebar = undefined;
        return;
      }
      if (sidebar) return;

      sidebar = document.createElement("aside");
      sidebar.className = "feature-web-sidebar";
      sidebar.setAttribute("aria-label", "Điều hướng VNeLaw");
      const brand = document.createElement("a");
      brand.className = "feature-web-brand";
      brand.href = `../${routes.home}/code.html`;
      brand.textContent = "VNeLaw";
      sidebar.appendChild(brand);

      featureLinks.forEach(([label, folder]) => {
        const link = document.createElement("a");
        link.href = `../${folder}/code.html`;
        link.textContent = label;
        if (folder === activeFeature) {
          link.setAttribute("aria-current", "page");
        }
        sidebar.appendChild(link);
      });
      document.body.prepend(sidebar);
    };
    updateFeatureSidebar();
    window.addEventListener("resize", updateFeatureSidebar);
  }

  const homePage = location.pathname.includes(routes.home);
  if (!homePage) {
    const commonMenuItems = [
      ["Trang chủ", routes.home],
      ["Tra cứu hợp đồng", routes.lookup],
      ["Hợp đồng mẫu", routes.contracts],
      ["Văn bản pháp luật", routes.documents],
      ["AI pháp luật", routes.assistant],
      ["Hỗ trợ pháp lý", routes.lawyer],
      ["Tin tức", routes.news],
      ["Thủ tục hành chính", routes.procedure],
      ["Tính thuế & lệ phí", routes.calculator],
      ["Hướng dẫn tra cứu", routes.guide],
    ];
    const menuButton = document.createElement("button");
    menuButton.type = "button";
    menuButton.setAttribute("aria-label", "Mở menu");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.innerHTML = '<span class="material-symbols-outlined">menu</span>';
    Object.assign(menuButton.style, {
      position: "fixed",
      top: "12px",
      left: "12px",
      zIndex: "1100",
      width: "40px",
      height: "40px",
      display: "none",
      placeItems: "center",
      border: "1px solid #bbcac5",
      borderRadius: "8px",
      color: "#006b5f",
      background: "#fff",
      cursor: "pointer",
      boxShadow: "0 4px 16px rgba(0,70,60,.12)",
    });
    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.setAttribute("aria-label", "Đóng menu");
    Object.assign(backdrop.style, {
      position: "fixed", inset: "0", zIndex: "1101",
      border: "0", background: "rgba(0,0,0,.32)", display: "none",
    });
    const drawer = document.createElement("aside");
    drawer.setAttribute("aria-label", "Điều hướng chính");
    Object.assign(drawer.style, {
      position: "fixed", inset: "0 auto 0 0", zIndex: "1102",
      width: "min(320px,86vw)", padding: "18px",
      overflowY: "auto", background: "#fff",
      boxShadow: "0 8px 30px rgba(0,0,0,.18)",
      transform: "translateX(-105%)", transition: "transform .2s ease",
    });
    const drawerHeader = document.createElement("div");
    drawerHeader.style.cssText = "display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;";
    const title = document.createElement("h2");
    title.textContent = "Danh mục";
    title.style.cssText = "margin:0;color:#111c2d;font-size:18px;";
    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Đóng menu");
    close.innerHTML = '<span class="material-symbols-outlined">close</span>';
    close.style.cssText = "width:36px;height:36px;border:0;border-radius:8px;background:#f2f6f5;color:#006b5f;cursor:pointer;";
    drawerHeader.append(title, close);
    drawer.appendChild(drawerHeader);
    commonMenuItems.forEach(([label, folder]) => {
      const link = document.createElement("a");
      link.href = `../${folder}/code.html`;
      link.textContent = label;
      link.style.cssText = "display:block;padding:12px 10px;border-bottom:1px solid #edf1f3;color:#263143;text-decoration:none;";
      drawer.appendChild(link);
    });
    document.body.append(backdrop, drawer, menuButton);
    const setOpen = (open) => {
      drawer.style.transform = open ? "translateX(0)" : "translateX(-105%)";
      backdrop.style.display = open ? "block" : "none";
      menuButton.setAttribute("aria-expanded", String(open));
    };
    menuButton.addEventListener("click", () => setOpen(true));
    backdrop.addEventListener("click", () => setOpen(false));
    closeButton.addEventListener("click", () => setOpen(false));
    close.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
    const updateMenuVisibility = () => {
      menuButton.style.display = window.matchMedia("(min-width: 1024px)").matches ? "grid" : "none";
    };
    updateMenuVisibility();
    window.addEventListener("resize", updateMenuVisibility);
  }

  if (!homePage) return;

  const header = document.querySelector("header");
  if (!header) return;
  header.classList.remove("bg-surface-container-lowest/90", "z-10");
  header.classList.add("bg-surface", "z-50");

  const brand = header.querySelector("a[href]");
  const topRow = brand && brand.parentElement;
  if (!brand || !topRow) return;
  brand.href = "./code.html";

  const menuButton = document.createElement("button");
  menuButton.type = "button";
  menuButton.setAttribute("aria-label", "Mở menu");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.textContent = "☰";
  Object.assign(menuButton.style, {
    width: "40px",
    height: "40px",
    border: "1px solid #bbcac5",
    borderRadius: "8px",
    color: "#006b5f",
    background: "#fff",
    cursor: "pointer",
    fontSize: "20px",
  });

  const brandGroup = document.createElement("div");
  Object.assign(brandGroup.style, {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  });
  topRow.insertBefore(brandGroup, brand);
  brandGroup.append(menuButton, brand);

  const backdrop = document.createElement("button");
  backdrop.type = "button";
  backdrop.setAttribute("aria-label", "Đóng menu");
  Object.assign(backdrop.style, {
    position: "fixed",
    inset: "0",
    zIndex: "1000",
    border: "0",
    background: "rgba(0,0,0,.32)",
    display: "none",
  });

  const drawer = document.createElement("aside");
  drawer.setAttribute("aria-label", "Điều hướng chính");
  Object.assign(drawer.style, {
    position: "fixed",
    inset: "0 auto 0 0",
    zIndex: "1001",
    width: "min(320px, 86vw)",
    padding: "24px 18px",
    overflowY: "auto",
    background: "#fff",
    boxShadow: "0 8px 30px rgba(0,0,0,.18)",
    transform: "translateX(-105%)",
    transition: "transform .2s ease",
  });

  const drawerTitle = document.createElement("h2");
  drawerTitle.textContent = "Danh mục";
  Object.assign(drawerTitle.style, {
    margin: "0 0 16px",
    color: "#111c2d",
    fontSize: "18px",
  });
  drawer.appendChild(drawerTitle);
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Đóng menu");
  closeButton.innerHTML = '<span class="material-symbols-outlined">close</span>';
  closeButton.style.cssText =
    "position:absolute;top:18px;right:18px;width:36px;height:36px;border:0;border-radius:8px;background:#f2f6f5;color:#006b5f;cursor:pointer;";
  drawer.appendChild(closeButton);

  const menuItems = [
    ["Trang chủ", routes.home],
    ["Tra cứu hợp đồng", routes.lookup],
    ["Hợp đồng mẫu", routes.contracts],
    ["Văn bản pháp luật", routes.documents],
    ["AI pháp luật", routes.assistant],
    ["Hỗ trợ pháp lý", routes.lawyer],
    ["Tin tức", routes.news],
    ["Thủ tục hành chính", routes.procedure],
    ["Tính thuế & lệ phí", routes.calculator],
    ["Hướng dẫn tra cứu", routes.guide],
  ];

  menuItems.forEach(([label, folder]) => {
    const link = document.createElement("a");
    link.href = `../${folder}/code.html`;
    link.textContent = label;
    Object.assign(link.style, {
      display: "block",
      padding: "12px 10px",
      borderBottom: "1px solid #edf1f3",
      color: "#263143",
      textDecoration: "none",
    });
    drawer.appendChild(link);
  });

  document.body.append(backdrop, drawer);
  const setOpen = (open) => {
    drawer.style.transform = open ? "translateX(0)" : "translateX(-105%)";
    backdrop.style.display = open ? "block" : "none";
    menuButton.setAttribute("aria-expanded", String(open));
  };
  menuButton.addEventListener("click", () => setOpen(true));
  backdrop.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  const clock = document.getElementById("top-live-clock");
  if (clock) {
    const updateClock = () => {
      clock.textContent = new Intl.DateTimeFormat("vi-VN", {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }).format(new Date());
    };
    updateClock();
    window.setInterval(updateClock, 1000);
  }
})();
