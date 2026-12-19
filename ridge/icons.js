const paths = {
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 bookmark:'M6 3h12v18l-6-4-6 4z',
 print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM18 12h1',
 knot:'M2 16c6 0 13-8 9-12S2 8 8 14s12 8 14 2-5-7-10-2-4 8 0 8 5-7 1-11 4-10 9-7',
 home:'M2 11 12 3l10 8m-17-2v12h14V9M10 21v-7h4v7',
 truck:'M2 17V6h12v11H8m6-8h5l3 5v3h-2M4 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0M16 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0M2 17h2m10 0h2',
 pack:'M5 21V10a7 7 0 0 1 14 0v11H5M9 21v-7h6v7M10 9h4M9 4V2h6v2M5 13H2v6h3m14-6h3v6h-3',
 arrow:'M5 12h14m-6-6 6 6-6 6',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 0v4m0 16v4M0 12h4m16 0h4M5 5l4 4m6 6 4 4M5 19l4-4m6-6 4-4M12 3l2 7 6 2-6 2-2 7-2-7-6-2 6-2zM12 3v18',
 moon:'M19 18A10 10 0 0 1 9 3a10 10 0 1 0 10 15Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 red:'M6 2h12v5l-4 5v10h-4V12L6 7zM6 5h12M12 14v1',
 magnify:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 7 7',
 pin:'M12 22C10 18 4 13 4 9a8 8 0 1 1 16 0c0 4-6 9-8 13ZM15 9a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z',
 next:'M9 5l7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 threats:'M11 3q1-1.8 2 0l10 17q.5 1-1 1H2q-1.5 0-1-1ZM12 9v5m0 3v.5',
 water:'M12 2C9 7 4.5 11 4.5 15a7.5 7.5 0 0 0 15 0C19.5 11 15 7 12 2ZM13 19q3-.6 3-4',
 radio:'M4 9h16q2 0 2 2v8q0 2-2 2H4q-2 0-2-2v-8q0-2 2-2ZM4 9l16-7m-1 0h1v1M5 13h6m-6 4h6m-4-1v2M19 15a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 1 1 5.4 0',
 food:'M12 19V9C12 3 19 2 23 2q-1 10-11 10l6-6M12 15l-7-6m6 4Q2 14 1 6q10 0 10 7M1 22q11-8 22 0M6 22q6-4 12 0',
 power:'M16 1 3 14h8l-3 9 13-14h-8z',
 cross:'M9 2h6v7h7v6h-7v7H9v-7H2V9h7Z',
 aid:'M8 6V4q0-2 2-2h4q2 0 2 2v2M3 6h18q2 0 2 2v11q0 2-2 2H3q-2 0-2-2V8q0-2 2-2M12 10v7m-3.5-3.5h7',
 craft:'M9 15Q3 12 7 6l2 3q3-3 2-8 6 4 5 9l2-3q3 6-3 8c.5-2-1-4-2-5q0 4-4 5ZM2 17l1-2 19 6-1 2zM2 21l6-2m8-2 5-2 1 2-3 1M3 23l9-3',
 family:'M15.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M6 21v-2a6 6 0 1 1 12 0v2ZM7 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m15 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M6 21H1v-2q0-5 6-4m11 6h5v-2q0-5-6-4',
 list:'M8 4H4v18h16V4h-4M8 6V2h8v4ZM7 11l1 1 2-2m3 1h4M7 17l1 1 2-2m3 1h4'
}
export function icon(name){
 const filled=['pin','power','cross'].includes(name)
 return `<svg aria-hidden="true" class="i ${name}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${filled?0:1.6}" stroke-linecap="round" stroke-linejoin="round" fill="${filled?'currentColor':'none'}" fill-rule="evenodd"><path d="${paths[name]}"/></svg>`
}
