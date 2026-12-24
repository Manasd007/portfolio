const LAMP_KEY = "lamp";

const root = () => document.documentElement;

export const isLampOn = () => root().dataset.lamp === "uv";

export function setLamp(on: boolean) {
  if (on) root().dataset.lamp = "uv";
  else delete root().dataset.lamp;
  try {
    localStorage.setItem(LAMP_KEY, on ? "uv" : "day");
  } catch {}
}

export function watchLamp(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["data-lamp"] });
  return () => observer.disconnect();
}

export const LAMP_BOOT = `document.documentElement.classList.add("js");try{if(localStorage.getItem("${LAMP_KEY}")==="uv")document.documentElement.dataset.lamp="uv"}catch{}`;
