/* Anterior and posterior diagrams. Each body is 7.7 heads tall.
   A selected deep structure is projected over the superficial layer.
   Landmarks and attachments: OpenStax Anatomy and Physiology 2e, ch. 11. */
(() => {
  let serial = 0;
  window.atlas = (regions = [], active = '', side = 'both') => {
    const uid = 'mfAtlas' + (++serial);
    const focus = active || regions[0];
    const has = id => id && (id === focus || regions.includes(id));
    const ref = key => 'url(#' + uid + key + ')';
    const level = id => !has(id) ? 'soft' : id === focus ? 'hot' : 'warm';
    const palette = {
      soft: ['#e9efef', '#dbe3e3', '#c5d0d2'],
      hot: ['#ff9a70', '#f57451', '#dc553c'],
      warm: ['#ffd2b7', '#ffac8b', '#ef8a6f'],
      base: ['#f0f4f4', '#e6eded', '#cdd8da'],
      bone: ['#f7f9f9', '#eff4f4', '#dce5e6'],
      deep: ['#d7e2e3', '#cdd9dc', '#b9c7cc']
    };
    const defs = Object.entries(palette).map(([key,[a,b,c]]) =>
      '<radialGradient id="' + uid + key + '" cx=".43" cy=".35" r=".72">' +
      '<stop stop-color="' + a + '"/><stop offset=".64" stop-color="' + b +
      '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>').join('');
    const line = (path, color = '#fff', width = .56, opacity = .68) =>
      '<path fill="none" pointer-events="none" stroke="' + color + '" stroke-width="' +
      width + '" opacity="' + opacity + '" d="' + path + '"/>';
    const shape = (d, tone, sw = .81, stroke = '#fff') =>
      '<path d="' + d + '" fill="' + ref(tone) + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
    const base = d => shape(d,'base',1.02,'#c7d3d6');
    const m = (id, d, fibers = '', tone = 'soft') => {
      const heat = has(id);
      return '<g' + (id ? ' data-zone="' + id + '" style="cursor:pointer"' : '') + '>' +
        shape(d, heat ? level(id) : tone, heat ? .95 : .82, heat ? '#fff8f5' : '#fafcfc') +
        (fibers ? line(fibers, heat ? '#fff3e7' : '#abbec3', heat ? .63 : .52, heat ? .44 : .51) : '') + '</g>';
    };
    const mirror = s => s + '<g transform="scale(-1 1)">' + s + '</g>';
    // Continuous outline behind all individually mapped territories.
    const trunk = base('M0 42 L10.3 42 Q9 56 12 61 C16 67 31 68 40 72 C47 73 52 80 52 90 L37 101 Q37 113 31 130 Q27 145 30 153 Q36 166 36 175 C40 194 41 214 38 233 C36 248 31 259 33 275 C35 283 33 290 35 296 C43 319 38 335 35 350 C33 360 32 373 33 382 Q34 389 39 395 C43 398 42 403 40 404 Q34 407 23 406 C18 405 18 402 19 398 L19 389 C17 387 18 384 19 381 C22 370 18 349 15 340 Q11 329 13 311 Q16 299 12 284 Q9 272 8 258 C4 243 2 222 2 210 L0 209 Z');
    const hands = base('M38 73 C53 72 57 86 57 101 Q62 111 62 123 Q62 136 65 142 C68 147 71 148 72 157 Q73 168 75 178 L79 194 Q85 202 86 207 L94 216 C96 219 94 221 92 220 L86 216 L92 231 C93 234 91 235 89 233 L84 223 L88 237 C88 240 85 240 84 238 L79 224 L82 237 C82 240 79 240 78 237 L74 225 L76 233 Q75 237 72 233 L68 218 Q66 214 67 207 L66 197 Q54 173 53 162 Q51 149 46 139 Q40 126 38 113 L35 96 L35 80 Z');
    const frontArm = [
      m('','M41 101 C42 115 48 128 58 145 Q49 142 46 136 Q40 123 39 110 Z','','deep'),
      m('biceps','M52 91 C62 110 64 120 60 140 C54 140 44 126 42 113 L42 99 Z','M48 101 Q46 119 58 135 M53 104 Q52 121 59 132'),
      m('midDelt','M39 73 Q54 74 56 91 L56 106 Q51 111 49 117 Q43 109 41 98 C41 89 36 78 30 75 Z','M44 77 Q53 88 53 106'),
      m('frontDelt','M30 75 Q35 73 40 74 Q54 87 49 116 Q43 109 41 98 C41 89 36 78 30 75 Z','M38 77 Q48 88 47 106 M41 79 Q51 89 49 101'),
      m('','M60 126 Q62 139 66 145 C73 151 71 165 73 176 L77 192 C73 188 69 176 65 165 Q61 153 60 143 Z','M63 145 Q69 155 70 172'),
      m('forearm','M51 142 Q56 145 61 145 Q62 157 69 179 C63 170 54 159 51 142 Z'),
      m('forearm','M53 155 Q66 168 72 193 Q68 191 64 188 Q55 169 53 155 Z','M58 166 L69 190'),
      line('M67 181 L73 202 M72 184 L78 205 M67 198 Q72 196 78 195 M68 210 Q76 209 83 215 M72 216 Q72 219 74 223','#afc1c6',.68)
    ].join('');
    const backArm = [
      m('','M39 97 L54 90 Q62 115 60 127 Q59 135 61 144 L53 145 C46 136 39 120 39 109 Z','','deep'),
      m('triceps','M42 101 C48 119 50 127 56 139 Q42 132 40 107 Z','M43 111 Q45 125 52 133'),
      m('triceps','M55 95 Q65 122 60 135 L58 141 C55 126 46 117 46 103 Z','M53 104 Q58 115 59 129'),
      m('','M60 134 Q65 144 69 150 C73 161 72 176 75 181 C70 169 62 157 60 134 Z'),
      m('','M61 148 C66 159 75 178 76 193 L69 194 Q61 170 61 148 Z','M64 158 L73 189'),
      m('','M60 148 Q60 162 69 193 L65 188 Q53 165 54 152 Z','M57 155 Q61 175 65 181'),
      line('M55 142 Q58 147 61 145 M68 193 L73 213 M72 192 L79 213 M75 191 L84 211 M80 202 L85 214 M69 196 L77 194','#aabdc1',.74),
      m('delts','M20 80 Q32 75 40 73 C53 73 57 87 56 103 L54 115 Q49 107 44 105 C38 101 33 87 20 80 Z','M28 80 Q44 85 51 107 M36 78 Q51 82 53 104 M43 77 Q54 80 54 97')
    ].join('');
    const anterior = [
      // Anterior neck: sternocleidomastoid contours framing the flexors.
      m('upperTrap','M12 60 C16 66 28 68 39 72 Q28 71 19 73 L8 75 Z'),
      m('','M11 45 L13 54 L11 62 L4 76 L2 73 Z','M10 54 L5 70'),
      m('neck','M.5 44 L10 45 Q5 59 3 73 L.5 75 Z','M5 53 L2 68','base'),
      m('lats','M36 97 Q40 106 34 121 L29 128 L30 106 Z'),
      m('obliques','M32 112 Q28 128 29 143 L29 153 Q31 161 34 165 Q20 162 12 175 L10 132 L15 114 Z','M24 122 L13 142 M28 126 L14 150 M28 134 L14 159 M27 147 L16 166'),
      m('serratus','M36 97 L35 109 Q30 108 21 115 Q25 106 36 97 Z M35 109 L33 117 Q29 115 20 122 Q24 114 35 109 Z M33 117 L31 124 Q27 122 19 129 Q24 120 33 117 Z M31 125 L29 131 Q24 130 19 136 Q23 128 31 125 Z'),
      m('abs','M1 107 Q8 106 14 111 L15 123 Q8 120 1 123 Z M1 124 Q8 121 15 124 L14 138 Q9 136 1 138 Z M1 139 Q8 137 14 139 L13 153 Q7 151 1 153 Z M1 154 Q9 152 13 154 L12 172 L3 191 L1 191 Z','M4 113 L4 120 M5 126 L5 135 M5 141 L5 150 M5 156 L5 175'),
      m('pecs','M1 78 Q12 75 24 75 Q35 77 40 90 Q42 99 44 108 Q37 102 32 106 Q22 113 12 110 Q1 109 1 103 Z','M5 80 Q26 80 39 96 M5 85 Q22 84 38 97 M5 90 Q23 90 38 99 M5 96 Q24 98 38 100 M5 102 Q24 106 37 101'),
      line('M1 76 Q17 71 28 74 M0 112 L0 145 M0 158 L0 167','#b0c1c5',.7),
      m('','M13 169 Q18 165 31 162 L26 174 L14 184 L2 196 L2 188 Z','','bone'),
      m('hipFlex','M30 163 Q20 161 15 168 Q12 179 6 189 Q10 193 17 198 Q17 185 26 177 Z M13 175 L8 160 L4 157 Q4 179 7 187 Z','M25 167 Q13 180 13 192'),
      m('','M32 163 Q41 184 39 214 L36 201 Q32 182 27 178 Z'),
      m('adductors','M14 193 C16 201 14 215 8 231 Q6 255 12 270 L8 260 Q2 230 3 204 L2 199 Z M14 194 Q21 197 18 215 Q16 236 11 248 Q6 226 14 194 Z','M6 204 Q5 227 8 236 M15 204 L13 228'),
      m('quads','M33 179 Q43 208 36 237 Q32 250 31 267 C23 261 27 245 25 231 L30 188 Z M22 222 Q16 246 13 250 C8 260 12 276 18 276 Q23 273 23 258 Z','M34 196 Q38 222 30 248 M19 240 Q13 259 17 270'),
      m('quads','M26 182 Q34 197 28 229 L23 267 C20 257 17 223 17 214 C17 203 21 186 26 182 Z','M26 191 Q25 207 24 224 L23 252 M23 194 Q21 218 22 239 M28 193 Q30 210 26 224'),
      m('','M30 171 Q27 184 21 197 Q14 216 10 234 L10 250 Q8 238 9 226 Q11 211 16 197 Q19 183 27 173 Z'),
      m('','M19 270 Q24 266 29 269 Q33 274 29 282 Q25 285 21 282 Q19 279 19 270 Z','','bone'),
      m('','M30 281 L33 270 Q32 282 34 291 L30 295 L27 286 Z'),
      m('','M14 280 Q17 285 18 293 L15 299 Q16 294 14 280 Z'),
      m('','M16 296 Q21 303 20 323 L22 350 Q12 337 14 314 Z','M16 310 L18 332'),
      m('shin','M27 290 Q35 298 33 319 Q32 345 29 352 L26 380 Q22 365 23 343 L22 309 Q22 296 27 290 Z','M26 300 Q31 324 26 355 M24 310 Q24 332 25 344'),
      m('','M32 293 Q44 310 35 343 L31 374 L29 363 Q35 329 34 314 Z'),
      line('M22 343 Q25 365 23 384 M31 369 Q30 376 32 384 M24 386 L26 398 M28 386 L32 397 M32 392 L37 398 M20 399 Q25 395 40 399 M26 399 L26 405 M30 399 L31 405 M34 399 L35 404 M37 399 L38 403','#a9bdc0',.72)
    ].join('');
    const rhomboid = m('rhomboid','M1 75 L20 83 L19 89 L1 81 Z M1 82 L19 90 L22 111 Q10 101 1 98 Z','M5 87 L18 94 M5 92 L19 101 M5 96 L19 105');
    const erectors = m('erectors','M1.4 91 Q8 104 10 130 Q13 148 15 166 L10 177 L3 184 Q1 165 1.4 91 Z','M4 106 L6 171 M7 120 L10 166 M11 146 L12 162','base');
    const posterior = [
      m('','M11 55 Q10 65 21 72 L9 70 Z'),
      m('obliques','M32 122 Q26 145 32 160 L18 169 L18 149 Z','M24 143 L28 155 M22 147 L26 159'),
      m('lats','M38 97 L35 116 Q32 128 27 138 L21 160 L5 169 L1 128 Q22 116 24 106 Z','M31 111 Q26 126 7 136 M34 109 Q29 130 8 145 M32 119 Q29 135 11 152 M28 133 L16 155'),
      m('','M2 119 C10 147 16 154 25 160 L16 176 L1 184 Z','','bone'),
      m('','M21 104 Q30 98 36 95 L39 103 Q34 103 22 111 Z','M24 106 L34 101','deep'),
      m('cuff','M19 78 Q30 74 39 78 L26 82 L20 82 Z M19 84 L35 85 L40 90 Q34 95 21 104 Z M21 104 L39 92 L39 97 L22 107 Z','M22 88 L35 89 M22 94 L36 90 M23 99 L36 92'),
      m('upperTrap','M1 45 L10 46 Q8 59 17 64 Q24 68 39 72 Q32 76 21 81 L1 82 Z','M4 53 Q5 68 27 74 M4 61 Q8 74 23 78 M3 69 Q7 78 16 79'),
      m('nape','M.65 39 L9 41 L8 53 Q6 57 6 61 L1 68 Z','M3 48 L3 61'),
      m('traps','M1 79 Q10 81 22 79 L32 79 L20 87 Q16 96 14 103 L1 133 Z','M3 84 L21 82 M3 90 L17 86 M3 97 L17 89 M3 105 L15 94 M3 113 L12 101 M3 122 L10 109'),
      has('erectors') ? erectors : '',
      has('rhomboid') ? rhomboid : '',
      focus === 'erectors' && has('rhomboid') ? erectors : '',
      line('M0 65 L0 173','#b5c5c9',.85),
      m('medius','M17 166 Q26 160 32 158 Q37 168 36 188 Q27 179 16 176 Z','M23 166 L32 180 M28 164 L34 179'),
      m('adductors','M4 201 L19 200 Q15 230 10 246 L12 266 Q4 238 4 221 Z','M8 213 L9 234'),
      m('hamstrings','M12 195 Q8 230 11 244 Q15 258 14 277 Q23 262 24 247 L20 207 Z M18 196 Q24 203 24 229 L21 254 L16 271 L16 253 Q16 247 13 235 L12 210 Z','M14 213 Q13 232 18 246 M19 214 Q23 239 19 252'),
      m('hamstrings','M20 197 Q30 199 34 215 Q36 232 30 249 L31 284 C29 274 24 264 23 249 Q25 217 20 197 Z','M26 208 Q32 225 27 251 M32 219 L30 240'),
      m('','M35 196 Q42 221 32 254 L32 237 Q36 220 30 204 Z','','bone'),
      m('glutes','M1 185 L13 167 Q23 166 33 179 Q40 191 35 202 L29 213 Q25 213 20 210 Q9 212 3 204 Q.5 199 1 185 Z','M12 173 Q19 175 33 187 M8 179 Q20 183 34 196 M5 185 Q20 194 32 201 M4 191 Q17 202 28 207 M6 198 Q12 205 22 208'),
      m('','M16 269 Q21 262 25 267 L30 282 L24 292 L16 284 Z','','base'),
      m('soleus','M15 303 Q26 291 35 304 C42 325 36 343 32 355 L27 369 Q23 358 18 350 Q9 332 15 303 Z','M17 325 Q18 342 24 351 M35 327 L30 351'),
      m('calves','M18 277 Q27 292 25 309 C25 323 25 335 20 340 Q12 335 13 316 Q13 302 18 292 Z M29 281 Q25 292 25 311 Q25 324 32 331 C39 324 40 311 34 298 Q30 292 29 281 Z','M18 297 Q14 324 20 335 M21 294 Q25 317 21 331 M30 295 Q27 314 31 324 M32 297 Q38 312 33 322'),
      focus === 'soleus' ? m('soleus','M15 310 Q22 303 36 306 Q40 332 32 354 L27 367 Q11 339 15 310 Z','M18 316 Q20 342 25 350 M25 313 L26 352 M32 315 L29 348') : '',
      m('','M19 346 Q27 357 33 346 Q29 360 29 379 L27 392 L23 392 L23 379 Z','','bone'),
      line('M18 386 Q22 382 23 380 M29 380 Q30 385 33 386 M20 399 Q23 404 28 402 Q31 401 32 395 M31 402 L38 399','#a9bdc0',.75)
    ].join('');
    const head = front => {
      const ear = base('M13 23 Q19 18 18 26 L16 34 Q15 37 13 36 Z');
      const outline = front
        ? 'M0 5 C12 5 16 14 15 25 L14 34 Q14 42 9 46 L5 50 Q3 51 0 51 Q-3 51 -5 50 L-9 46 Q-14 42 -14 34 L-15 25 C-16 14 -12 5 0 5 Z'
        : 'M0 5 Q17 5 15 25 Q15 38 10 42 Q6 47 0 47 Q-6 47 -10 42 Q-15 38 -15 25 Q-17 5 0 5 Z';
      const face = front
        ? mirror(line('M2 25 Q7 22 12 24 M4 28 L9 28 M1 35 L3 35 M0 40 Q2 39 4 40','#abbfc0',.88,.62))
        : line('M-11 39 Q-7 43 0 43 Q7 43 11 39','#c2d0d1',.6,.48);
      return mirror(ear) + base(outline) + face;
    };
    const figure = (front, x) => '<g transform="translate(' + x + ' 0)">' +
      mirror(trunk + hands + (front ? anterior + frontArm : posterior + backArm)) +
      (front && has('heart') ? m('heart','M-9 88 Q-2 80 4 87 Q10 80 16 89 Q19 99 10 107 Q-6 103 -9 96 Z') : '') +
      (front && has('diaphragm') ? m('diaphragm','M-31 124 Q-23 99 0 111 Q24 102 31 124 Q19 114 0 119 Q-17 111 -31 124 Z') : '') +
      (front ? shape('M-18 182 Q0 188 18 182 Q8 196 4 209 L-4 209 Q-8 196 -18 182 Z','base') : '') +
      head(front) + '</g>';
    const both = side !== 'front' && side !== 'back';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (both ? 404 : 202) +
      ' 412" width="100%" stroke-linecap="round" stroke-linejoin="round" class="mf-anatomy">' +
      '<defs>' + defs + '</defs>' + (side !== 'back' ? figure(true,101) : '') +
      (side !== 'front' ? figure(false,both ? 303 : 101) : '') + '</svg>';
  };
})();
