export const appearanceStorageKey = "relay-appearance";

export const appearanceRootKeys = [
  "accent",
  "bubble",
  "text",
  "density",
] as const;

export const appearanceScript = `(function(){try{var a=JSON.parse(localStorage.getItem("${appearanceStorageKey}")||"{}");var d=document.documentElement;${JSON.stringify(appearanceRootKeys)}.forEach(function(k){if(typeof a[k]==="string")d.dataset[k]=a[k];});}catch(e){}})();`;
