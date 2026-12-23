document.addEventListener("DOMContentLoaded", () => {

  const nav = document.querySelector(".category__links");
  const indicator = document.querySelector(".category-indicator");

  if (!nav || !indicator) return;

  const links = nav.querySelectorAll("a");
  const current = nav.querySelector('[aria-current="page"]');

  const duration = 400;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let navigating = false;

  function moveIndicator(link, animate = true) {

    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();

    const fontSize = parseFloat(
      getComputedStyle(link).fontSize
    );

    const x =
      linkRect.left - navRect.left - fontSize * 1.2;

    const y =
      linkRect.top - navRect.top +
      (linkRect.height - indicator.offsetHeight) / 2;

    indicator.style.transition = animate && !reducedMotion.matches
      ? `transform ${duration}ms ease-in-out, opacity 200ms ease`
      : "none";

    indicator.style.transform =
      `translate(${x}px, ${y}px)`;

    indicator.style.opacity = "1";
  }

  // 현재 페이지 위치에 사각형 표시

  if (current) {
    moveIndicator(current, false);
  }

  // 카테고리 클릭 시 애니메이션

  links.forEach(link => {

    link.addEventListener("click", event => {

      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) return;

      event.preventDefault();

      if (navigating || link === current) return;

      navigating = true;

      const destination = link.href;

      // 메인 페이지에서는 사각형이 나타난 후 이동

      if (!current) {
        moveIndicator(link, false);

        window.location.href = destination;
        return;
      }

      // 사각형을 다음 카테고리로 이동

      moveIndicator(link, true);

      // 애니메이션 종료 후 페이지 이동

      setTimeout(() => {
        window.location.href = destination;
      }, reducedMotion.matches ? 0 : duration);

    });

  });

  // 뒤로 가기 캐시에서 복원될 때 현재 메뉴 상태 초기화
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      navigating = false;
      if (current) moveIndicator(current, false);
      else indicator.style.opacity = "0";
    }
  });

  // 반응형 화면 크기 대응

  window.addEventListener("resize", () => {

    if (current && !navigating) {
      moveIndicator(current, false);
    }

  });

});

/* ==================================
   Page Layout Transition
================================== */

(() => {

  let previousLayout = null;

  try {

    previousLayout =
      sessionStorage.getItem("previousLayout");

    sessionStorage.removeItem("previousLayout");

  } catch (error) {}


  // Index → Category

  if (previousLayout !== "category") {

    document.documentElement.classList.add(
      "layout-enter"
    );

  }


  // Category → Index

  if (previousLayout === "category") {

    document.documentElement.classList.add(
      "layout-return"
    );

  }


  // 현재 페이지 레이아웃 기록

  document.addEventListener("click", (event) => {

    const link = event.target.closest("a[href]");

    if (!link) return;

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target === "_blank" ||
      link.hasAttribute("download")
    ) return;


    // 외부 링크 제외

    const isInternal =
      link.origin === window.location.origin;

    if (!isInternal) return;


    // 현재 페이지 링크 제외

    if (link.href === window.location.href) return;


    // 현재 페이지 종류 확인

    const layout =
      document.body.classList.contains("category-page")
        ? "category"
        : "index";


    try {

      sessionStorage.setItem(
        "previousLayout",
        layout
      );

    } catch (error) {}

  }, true);

})();
