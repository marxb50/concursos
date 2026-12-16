const caminhos = {
 home:'M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2z',
 game:'M7 6h10q3 0 4 5l1 6q0 4-3 3l-4-4H9l-4 4q-3 1-3-3l1-6q1-5 4-5ZM8 9v4m-2-2h4m5 1h.2m2.6-2.5h.2',
 review:'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 8v5l3 2',
 stats:'M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 play:'M6 4v16l14-8Z',chev:'M9 5l7 7-7 7',prev:'M14 5l-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',up:'m6 15 6-6 6 6',down:'m6 9 6 6 6-6',
 star:'M12 2l3 6.2 6.9 1-5 4.8 1.2 7-6.1-3.3L5.8 21 7 14 2 9.2l6.9-1Z',
 search:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0M15.5 15.5 21 21',
 tune:'M3 7h4m5 0h9M3 17h10m5 0h3M7 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0m6 10a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 close:'m6 6 12 12M6 18 18 6',ok:'m4 12 5 5L20 6',
 video:'M3 8q0-3 3-3h12q3 0 3 3v8q0 3-3 3H6q-3 0-3-3ZM10 9l5 3-5 3z',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',flag:'M5 22V4q4-3 8 0t7 0v10q-3 3-7 0t-8 0',
 target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-3 3V2m0 4h4',
 cup:'M6 4h12v5a6 6 0 0 1-12 0zm0 2H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 0h10',
 pin:'M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1Z',
 timer:'M21 14a9 9 0 1 0-18 0 9 9 0 1 0 18 0M9 2h6m-3 3V2m0 7v5l3 2',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.2',
 exit:'M12 5H5v14h14v-7M11 13 21 3m-7 0h7v7',
 list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
 random:'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 pause:'M8 5v14m8-14v14',
 heart:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2Zm6-2v15m6-12v15'
};
function icon(k,size=21,fill='none'){
 return `<svg aria-hidden="true" class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><path d="${caminhos[k]}"/></svg>`;
}
const desenhos={
 portugues:`<g transform="rotate(-10 30 30)"><path fill="#ee6438" d="M6 15q12-3 24 4 12-7 24-4v32q-12-3-24 3-12-6-24-3Z"/><path fill="#fff6db" d="M9 10q11-1 21 5 11-6 21-5v32q-11-1-21 4-10-5-21-4Z"/><path stroke="#ef8b60" d="M30 15v30m-16-25 10 2m-10 5 10 2m-10 5 6 1m15-13 11-2m-11 9 11-2m-11 9 8-2"/><path fill="#ff8751" d="M39 12v13l3-4 3 3V11Z"/></g>`,
 matematica:`<g transform="rotate(9 30 30)"><rect x="11" y="8" width="38" height="47" rx="7" fill="#6954bb"/><rect x="11" y="5" width="38" height="46" rx="7" fill="#9685ef"/><rect x="16" y="10" width="28" height="12" rx="3" fill="#fbf6ff"/><path stroke="#6954bb" d="M22 17h6m5 0h6"/><path stroke="#fff" stroke-width="5" d="M19 29h2m8 0h2m8 0h2M19 36h2m8 0h2m-12 7h2m8 0h2"/><path stroke="#ffce61" stroke-width="6" d="M40 36v7"/></g>`,
 informatica:`<g transform="rotate(-5 30 30)"><path fill="#188782" d="M25 39h10l2 10H23z"/><rect x="5" y="10" width="50" height="34" rx="5" fill="#176a79"/><rect x="9" y="14" width="42" height="24" rx="2" fill="#4ad9c9"/><path fill="#92f0d5" d="M10 16h27L11 36Z"/><path stroke="#0e7d7f" stroke-width="4" d="M19 50h22"/><path d="M27 21l1 14 4-4 5 6 3-3-5-6 5-2Z" fill="white" stroke="#15556d" stroke-width="1.6"/></g>`,
 logo:`<circle cx="30" cy="30" r="28" fill="#123752"/><circle cx="30" cy="25" r="13" fill="#ffd051"/><path fill="#0da8ab" d="M3 31q12-9 27-2t27 0Q57 57 30 58Q6 57 3 31"/><path fill="none" stroke="#fff7d6" stroke-width="3" d="M8 32q9-6 22 0t22 0M16 41q6-4 14 0t14 1"/><path fill="none" d="M32 16q5-1 6 3 2-6 7-6" stroke="#103c54" stroke-width="2.8"/>`
};
function dibujo(tipo){return `<svg class="illustration" aria-hidden="true" viewBox="0 0 60 60" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.4">${desenhos[tipo]}</svg>`}
