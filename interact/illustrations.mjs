// Original, code-drawn SVG artwork. No remote images, fonts or third-party art.
const drawings = {
  ticket: '<path fill="#f1d8bf" d="M25 42h110v23a12 12 0 0 0 0 24v23H25V89a12 12 0 0 0 0-24Z"/><path stroke-dasharray="4 6" d="M105 45v64"/><text x="60" y="87" fill="currentColor" stroke="none" text-anchor="middle" font-family="sans-serif" font-size="25">24H</text>',
  controller: '<rect x="27" y="34" width="106" height="79" rx="15" fill="#e4e9df"/><path d="M39 52h83M48 79h24m-12-12v24"/><circle cx="104" cy="73" r="5" fill="#E7B28C"/><circle cx="115" cy="87" r="5" fill="#E7B28C"/><path d="M63 113v8h33v-8"/>',
  gift: '<rect x="35" y="65" width="90" height="57" rx="7" fill="#f1d8bf"/><rect x="28" y="50" width="104" height="21" rx="5" fill="#e4e9df"/><path d="M80 51v71M77 50C35 51 45 17 61 29c9 6 16 21 16 21Zm6 0c42 1 32-33 16-21-9 6-16 21-16 21Z"/>',
  patch: '<rect x="31" y="26" width="98" height="99" rx="16" fill="#e4e9df"/><path d="m52 60 10-11 11 11m-11-11v29m47 11-10 11-11-11m11 11V71"/><path stroke-dasharray="2 5" d="M42 37h76v77H42Z"/>',
  toolbox: '<rect x="27" y="53" width="106" height="66" rx="10" fill="#f1d8bf"/><path d="M61 53V39a8 8 0 0 1 8-8h22a8 8 0 0 1 8 8v14M28 78h104"/><rect x="71" y="71" width="18" height="18" rx="3" fill="#e4e9df"/>',
  parcel: '<path fill="#f1d8bf" d="m30 51 50-23 50 23v60l-50 22-50-22Z"/><path d="m30 51 50 24 50-24M80 75v58m-27-93 50 23"/><path fill="#fffaf1" d="m93 82 23-10v20l-23 10Z"/>',
  sun: '<circle cx="80" cy="76" r="29" fill="#f1d8bf"/><path d="M80 25v12m0 78v12m-51-51h12m78 0h12M44 40l9 9m54 54 9 9m-72 0 9-9m54-54 9-9"/><path d="M69 79q11 12 22 0"/>',
  map: '<path fill="#e4e9df" d="m30 41 34-11 32 11 34-11v80l-34 11-32-11-34 11Z"/><path d="M64 30v80m32-69v80"/><path stroke-dasharray="3 6" d="m41 97 19-31 24 19 30-34"/><circle cx="114" cy="51" r="6" fill="#E7B28C"/>',
  heart: '<path fill="#f1d8bf" d="M80 118S21 83 36 51c10-22 34-20 44-2 10-18 34-20 44 2 15 32-44 67-44 67Z"/><path d="m50 75 13 13m47-36 5 12"/>',
  cup: '<path fill="#e4e9df" d="M39 61h67v34c0 30-67 30-67 0Z"/><path d="M106 66c39-8 34 39 0 28M31 123h88M56 43q-10-10 0-20m20 20q-10-10 0-20m20 20q-10-10 0-20"/>',
  team: '<circle cx="61" cy="54" r="16" fill="#f1d8bf"/><circle cx="104" cy="57" r="14" fill="#e4e9df"/><path fill="#e4e9df" d="M30 117v-12c0-38 61-38 61 0v12Z"/><path d="M98 82q35 0 35 35h-31"/><path d="m72 30 7-9 7 9"/>',
  spark: '<path fill="#f1d8bf" d="m80 27 12 35 37 12-37 12-12 37-12-37-37-12 37-12Z"/><path d="m115 24 3 9 10 3-10 3-3 10-3-10-10-3 10-3ZM32 110l4 11m-10-5 15-1"/>',
  wind: '<path d="M27 64h73c32 0 19-41 2-24M35 81h85c24 0 21 32 4 29M45 99h30c27 0 14 32 0 20"/><path fill="#e4e9df" d="M39 47c-17-17-2-33 10-22 11-13 31 1 12 17Z"/>',
  home: '<path fill="#e4e9df" d="m30 70 50-41 50 41-10 4v49H40V74Z"/><path fill="#f1d8bf" d="M66 123V86h28v37"/><path d="M52 70h13M110 42V28H97v4"/>',
  plate: '<circle cx="83" cy="77" r="39" fill="#e4e9df"/><circle cx="83" cy="77" r="26"/><path d="M22 40v25m-7-25v16q0 12 14 0V40m-7 25v56m120-81v81m0-81q-17 8-13 38h13"/>',
  weather: '<circle cx="63" cy="52" r="25" fill="#f1d8bf"/><path fill="#e4e9df" d="M38 104c-26-29 12-56 30-35 14-36 59-17 52 9 29 1 26 33 0 33H50Z"/><path d="m58 121-4 8m28-8-4 8m28-8-4 8M37 23l5 8m-21 20 10 1"/>',
  clock: '<circle cx="80" cy="77" r="43" fill="#e4e9df"/><path d="M80 48v30l21 13M80 19v10m-11-10h22M40 33l-8 9m88-9 8 9"/><circle cx="80" cy="77" r="3" fill="currentColor"/>',
  music: '<path fill="#f1d8bf" d="M67 39v62l48-12V27Z"/><ellipse cx="49" cy="106" rx="18" ry="12" fill="#e4e9df"/><ellipse cx="97" cy="94" rx="18" ry="12" fill="#e4e9df"/><path d="m67 55 48-12M26 47l10-3m-8-8 6 11"/>',
  message: '<path fill="#e4e9df" d="M30 37h100v65H84l-24 19v-19H30Z"/><path d="M47 57h65M47 72h48M47 87h35"/><path fill="#f1d8bf" d="M113 47S94 36 99 26c4-7 10-6 14 0 4-6 10-7 14 0 5 10-14 21-14 21Z"/>',
  camera: '<path fill="#e4e9df" d="M28 55h27l9-17h32l9 17h27v64H28Z"/><circle cx="80" cy="85" r="24" fill="#f1d8bf"/><circle cx="80" cy="85" r="15"/><path d="M112 66h9m-83-20h14"/>',
  battery: '<rect x="31" y="48" width="95" height="59" rx="10" fill="#e4e9df"/><path d="M126 64h9v27h-9"/><path fill="#f1d8bf" d="m83 55-24 30h20l-6 20 27-31H80Z"/>',
  note: '<rect x="38" y="27" width="83" height="100" rx="9" fill="#e4e9df"/><path d="M55 25v12m18-12v12m18-12v12m18-12v12M58 56h46M58 78h46M58 100h30"/><path stroke="#b87755" d="m49 55 2 3 4-6m-6 25 2 3 4-6m-6 25 2 3 4-6"/>',
  phone: '<rect x="48" y="22" width="65" height="112" rx="11" fill="#e4e9df"/><path d="M68 34h25M73 122h15"/><path d="m69 68 7-9-3 16 11-5-5 17 13-12"/><path d="m28 55-10-7m11 21-12 4m114-17 10-6"/>',
  water: '<path fill="#e4e9df" d="M80 26s-35 38-35 63a35 35 0 0 0 70 0c0-25-35-63-35-63Z"/><path d="M59 88q0 21 21 21M27 125h104"/>',
  radio: '<rect x="48" y="47" width="67" height="79" rx="10" fill="#e4e9df"/><path d="M60 47V24h8v23m40 14h-9m-34 2h23m-23 12h23m-20 31h30m-30 9h30"/><path fill="#f1d8bf" d="M20 48q-12-14 0-28m10 7q-6 7 0 14m105-14q6 7 0 14m10-21q12 14 0 28"/>',
  jar: '<path fill="#e4e9df" d="M57 41h46v15q23 13 23 43c0 21-18 27-46 27s-46-6-46-27q0-30 23-43Z"/><rect x="53" y="30" width="54" height="14" rx="5" fill="#f1d8bf"/><circle cx="80" cy="91" r="18"/><path d="M80 79v24m-8-19h13q8 7-6 9t7 9"/>',
  parachute: '<path fill="#f1d8bf" d="M25 73a55 55 0 0 1 110 0q-14-14-27 0-14-14-28 0-14-14-28 0-13-14-27 0Z"/><path d="M52 73q0-47 28-55 28 8 28 55M25 73l43 42m12-42v42m55-42-43 42"/><path fill="#e4e9df" d="M64 115h32l-7 17H71Z"/>',
  pass: '<rect x="32" y="36" width="96" height="86" rx="9" fill="#e4e9df"/><circle cx="64" cy="69" r="13" fill="#f1d8bf"/><path d="M45 96q19-24 38 0m8-32h22m-22 15h16m-16 17h22M43 25h75"/>',
  album: '<rect x="33" y="24" width="93" height="108" rx="8" fill="#e4e9df"/><path d="M45 24v108"/><path fill="#fffaf1" d="m56 47 52-6 6 63-52 6Z"/><path d="m63 93 12-19 11 8 9-15 13 22"/><circle cx="76" cy="61" r="5" fill="#f1d8bf"/>',
  key: '<circle cx="60" cy="61" r="28" fill="#f1d8bf"/><circle cx="60" cy="61" r="11"/><path fill="#e4e9df" d="m78 81 40 40 13-13-10-10-8 4-5-5 5-9-17-17Z"/><path d="M106 31v14m-7-7h14"/>'
};
export function illustration(name, className = "play-art") {
  const drawing = drawings[name];
  if (!drawing) throw new Error("Unknown illustration: " + name);
  return `<svg class="${className}" viewBox="0 0 160 150" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 44C43 4 118 7 140 49c22 44-17 95-67 93C23 140 0 90 22 44Z" fill="#f1ece1" stroke="none"/>${drawing}<path d="m134 17 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#E7B28C" stroke="none"/></svg>`;
}
export const ART_NAMES = Object.keys(drawings);
