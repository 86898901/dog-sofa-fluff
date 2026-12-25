import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { deflateSync, crc32 } from 'node:zlib'

const N = 1024, S = 3, W = N*S
const pixels = new Uint32Array(W*W)
let seed = 86898901
function rand() {
  seed = (Math.imul(seed,1664525)+1013904223) >>> 0
  return seed / 4294967296
}
let mirror = false
function pair(draw) {
  draw()
  mirror = true
  draw()
  mirror = false
}
const color = hex => parseInt(hex,16)
function span(y,l,r,c) {
  const x = Math.max(0, Math.ceil((mirror ? N-r : l)*S-.5))
  const end = Math.min(W, Math.ceil((mirror ? N-l : r)*S-.5))
  if (end>x) pixels.fill(c,y*W+x,y*W+end)
}
function oval(hex,x,y,a,b=a) {
  const c=color(hex)
  for(let j=Math.max(0,Math.ceil((y-b)*S-.5));j<Math.min(W,(y+b)*S-.5);j++){
    const d=a*Math.sqrt(Math.max(0,1-(((j+.5)/S-y)/b)**2))
    span(j,x-d,x+d,c)
  }
}
// Flatten absolute line, quadratic and cubic commands into scanline crossings.
// Even-odd filling allows holes, including the center of the halo.
function path(hex, data) {
  const tokens=data.match(/[MLQC]|-?[\d.]+/g), rows=[]
  let i=0,x=0,y=0,x0=0,y0=0,cmd='M'
  const num=()=>Number(tokens[i++])
  function line(u,v){
    for(let j=Math.max(0,Math.ceil(Math.min(y,v)*S-.5));j<Math.min(W,Math.max(y,v)*S-.5);j++){
      (rows[j]??=[]).push(x+(u-x)*((j+.5)/S-y)/(v-y))
    }
    x=u;y=v
  }
  while(i<tokens.length){
    if(/[MLQC]/.test(tokens[i])) cmd=tokens[i++]
    const a=num(),b=num()
    if(cmd==='M'){
      line(x0,y0);x=x0=a;y=y0=b;cmd='L'
    }else if(cmd==='L') line(a,b)
    else {
      const h=x,k=y,c=num(),d=num(), cubic=cmd==='C'
      const e=cubic?num():c,f=cubic?num():d
      const steps=Math.ceil(4+Math.sqrt(Math.hypot(a-h,b-k)+Math.hypot(c-a,d-b)+Math.hypot(e-c,f-d))*1.7)
      for(let j=1;j<=steps;j++){
        const t=j/steps,s=1-t
        const blend=(p,q,r,u)=>cubic?s*s*s*p+3*s*s*t*q+3*s*t*t*r+t*t*t*u:s*s*p+2*s*t*q+t*t*r
        line(blend(h,a,c,e),blend(k,b,d,f))
      }
    }
  }
  line(x0,y0)
  const ink=color(hex)
  rows.forEach((xs,j)=>{
    xs.sort((a,b)=>a-b)
    for(let n=0;n<xs.length;n+=2) span(j,xs[n],xs[n+1],ink)
  })
}
const white='fffdf2', ice='c4e2e4', snow='edf7f4', shade='93c3cb'
function puff(x,y,r,lit=white,shadow=ice){
  oval(shadow,x,y+r*.17,r,r*.68)
  for(let i=0;i<7;i++){
    const t=i*Math.PI*2/7, a=(.32+rand()*.23)*r
    const u=x+.65*r*Math.cos(t),v=y+.37*r*Math.sin(t)
    oval(shadow,u,v+a*.21,a)
    oval(lit,u,v,a)
  }
  oval(lit,x,y,r*.74,r*.51)
}
function star(x,y,r,c='ffdf8a'){
  path(c,`M${x} ${y-r} Q${x+r*.1} ${y-r*.1} ${x+r*.68} ${y} Q${x+r*.1} ${y+r*.1} ${x} ${y+r} Q${x-r*.1} ${y+r*.1} ${x-r*.68} ${y} Q${x-r*.1} ${y-r*.1} ${x} ${y-r}`)
}
// Backlight and upholstery
pixels.fill(color('12364b'))
for(let i=24;i>0;i--){
  const hex=(v)=>Math.round(v).toString(16).padStart(2,'0')
  oval(hex(18+i*.08)+hex(112-i*2.42)+hex(119-i*1.84),512,355,i*31,i*23)
}
pair(()=>{
  path('235b69','512 389 184 0 247 0')
  path('1b5061','450 388 0 105 0 159')
  path('245f6b','512 339 424 0 451 0')
})
path('ba5b46','0 755 1024 755 1024 1024 0 1024')
path('e89164','0 832 1024 832 1024 1024 0 1024')
pair(()=>{
  path('c86e51','311 827 145 1024 158 1024 318 827')
  path('ce7354','430 827 360 1024 367 1024')
  path('783e38','71 769 161 769 133 860 88 860')
})
oval('9e4940',512,842,449,57)
path('103449','20 700 34 401 Q36 292 141 289 Q512 263 883 289 Q988 292 990 401 L1004 700')
path('59d6c1','29 696 43 400 Q44 302 141 298 Q512 272 883 298 Q980 302 981 400 L995 696')
path('087681','35 694 50 414 Q51 318 143 314 Q512 284 881 314 Q973 318 974 414 L989 694')
pair(()=>{
  path('129e9c','65 640 70 405 Q75 331 155 330 L443 316 430 614')
  path('116471','0 614 512 593 512 812 75 812 Q-4 809 0 740')
  path('153b4c','0 631 512 608 512 711 0 734')
  path('25b9ad','55 622 512 616 512 709 55 723')
  path('086371','61 723 512 709 512 774 57 779')
  path('102e40','0 500 C70 456 157 494 158 573 L138 767 Q132 823 68 821 L0 821')
  path('19aca4','0 509 C75 469 150 508 149 574 L129 767 Q125 814 68 812 L0 812')
  path('6ce1c5','0 509 C75 469 150 508 149 574 Q104 475 0 531')
  path('066578','0 583 C36 534 133 560 136 623 L125 756 Q122 804 68 805 L0 805')
  path('32bfb2','0 598 C42 547 132 576 130 636 L120 757 Q114 798 65 798 L0 798')
  path('108d94','0 607 C42 556 126 582 124 636 L114 757 Q108 792 65 792 L0 792')
  oval('096b7b',49,672,22,24);oval('39b9af',48,676,15);oval('117d87',47,670,15)
})
// Swept banks of stuffing
pair(()=>{
  path(shade,'364 669 C281 708 191 642 213 603 Q131 598 148 524 Q70 499 97 429 Q41 383 80 312 Q64 254 94 222 C150 313 300 272 392 432 L436 625')
  path(white,'370 648 C300 693 194 616 238 583 C187 604 128 545 167 503 C108 515 65 451 117 412 C68 411 50 345 91 319 Q67 264 94 222 C150 313 300 272 392 432 L436 625')
  path(snow,'364 643 Q288 675 246 604 Q297 636 313 595 C267 595 188 517 230 481 C183 486 129 444 148 395 Q86 369 94 275 Q135 352 244 364 L396 469')
  path(ice,'344 641 Q292 650 249 611 Q310 636 311 585 Q250 588 220 523 Q247 553 275 533 Q206 490 215 456 Q134 434 128 350 Q154 410 212 409 Q196 389 203 363 L365 437')
  puff(250,397,47);puff(293,445,42);puff(309,527,42)
  path(white,'104 339 Q136 389 191 397 Q125 392 104 339')
  path(ice,'111 430 Q109 483 185 489 Q124 495 111 430')
  path(ice,'170 524 Q199 560 236 566 Q180 566 170 524')
})
oval("96483d",520,895,310,39)
for(let i=0;i<52;i++) puff(rand()*1024,790+rand()*124,18+rand()*49,snow,shade)
puff(372,910,24);puff(671,909,33);puff(736,921,19);puff(482,930,17)
// Plumed tail
const brown='622f26',deep='a74b20',rust='cf601e',orange='ef8621',gold='ffb532',light='ffda76',cream='ffefbc',ink='361f24'
path(brown,'610 851 C741 763 819 831 868 677 Q884 689 886 719 L910 673 Q987 867 718 882')
path(gold,'610 851 C741 773 822 841 867 695 Q881 721 876 755 Q902 732 909 697 Q952 874 685 871')
path(orange,'648 857 Q800 785 858 766 Q847 792 833 802 Q882 790 901 757 Q870 851 742 852')
path(cream,'836 768 Q858 738 867 695 Q881 721 876 755 Q902 732 909 697 Q926 767 877 806 Q895 783 889 765 L861 786 865 763')
// Seated haunches and bib
pair(()=>{
  oval(brown,377,746,114,132);oval(rust,377,746,106,124)
  path(gold,'276 753 Q262 662 353 629 L349 822 Q328 700 276 753')
  oval(brown,330,839,70,41);oval(light,330,837,63,34)
  path(brown,'512 432 Q327 418 306 618 L326 607 Q306 658 334 707 L346 697 360 827 Q366 896 512 877')
  path(orange,'512 437 Q338 418 316 600 L344 583 Q314 648 341 689 L354 678 371 824 Q373 888 512 863')
  path(gold,'512 449 Q361 458 325 591 L350 577 Q326 639 343 665 L369 617 Q393 806 512 817')
})
path(light,'348 504 Q512 604 676 504 Q688 568 705 612 L670 594 Q690 668 654 726 L642 688 Q617 782 512 842 Q407 782 382 688 L370 726 Q334 668 354 594 L319 612 Q336 568 348 504')
path(cream,'355 520 669 520 Q663 583 687 610 L650 599 Q677 656 646 690 L635 658 Q605 746 561 770 L574 722 Q515 787 489 795 L500 753 Q406 717 388 642 L373 676 Q349 645 377 586 L343 612')
path('fffbdf','401 552 626 556 Q626 615 644 633 L607 618 Q607 673 547 695 L559 662 Q512 707 474 714 L481 687 Q409 662 401 609 L428 625')
pair(()=>{
  path(rust,'373 616 Q397 718 476 732 L483 850 354 850 Q367 748 342 666')
  path(brown,'350 685 Q360 748 351 810 C297 827 305 889 348 893 Q413 908 473 893 Q519 871 482 819 L475 719 Q452 768 433 732')
  path(orange,'342 656 Q356 733 359 816 C313 832 312 877 349 885 Q413 899 470 885 Q506 866 474 824 L467 717 Q386 699 342 656')
  path(gold,'364 681 Q391 752 375 827 L457 824 Q444 809 452 724 Q402 722 364 681')
  path(light,'341 828 Q375 803 384 763 L395 795 Q428 780 443 741 L465 823 Q496 845 478 874 Q453 900 348 884 Q304 867 341 828')
  path(cream,'328 851 Q348 806 390 830 Q437 805 472 837 Q496 887 427 885 L351 883 Q322 878 328 851')
  path(deep,'363 890 Q351 864 376 846 Q361 864 372 890 M420 890 Q411 858 432 846 Q421 865 429 890')
})
// Feathered ears behind the face
pair(()=>{
  path(brown,'419 255 C307 246 283 331 253 396 L259 393 Q237 512 303 551 Q348 579 406 490')
  path(rust,'414 266 C315 251 292 335 267 386 L278 377 C236 494 319 632 396 477')
  path(orange,'408 267 C303 260 308 349 270 389 L288 379 Q251 492 320 535 Q282 492 302 442 Q300 487 326 504 L364 313')
  path(gold,'387 273 Q322 264 296 364 Q311 337 332 335 L319 369')
  path(deep,'361 314 Q292 469 338 531 L412 464')
})
// Head, crown cowlick and cheek fur
path(brown,'329 392 Q304 274 437 229 L409 214 Q448 201 480 214 Q482 197 522 186 L516 209 Q580 191 610 229 Q728 269 696 401 L720 448 702 447 Q706 484 720 493 L686 491 Q642 558 512 564 Q382 558 338 491 L304 493 Q318 484 322 447 L304 448')
path(orange,'337 392 Q313 269 461 230 L431 217 Q465 214 491 231 Q484 209 508 199 L504 222 Q565 204 603 237 Q715 270 687 401 L705 438 688 434 Q691 467 705 484 L674 481 Q642 549 512 555 Q382 549 350 481 L319 484 Q333 467 336 434 L319 438')
path(gold,'351 366 Q337 273 470 236 L445 219 499 236 496 216 505 209 503 227 Q574 213 605 249 Q697 282 674 391 L689 421 661 413 Q680 457 687 462 L658 456 Q635 521 512 532 Q389 521 366 456 L337 462 Q344 457 363 413 L335 421')
path(light,'355 336 Q384 254 480 241 L461 225 500 238 502 216 505 229 Q575 211 622 265 Q569 237 526 249 L549 260 Q499 254 463 274 L473 257 Q407 266 355 336')
pair(()=>{
  path(light,'336 462 Q370 452 384 428 Q417 405 459 443 L512 529 512 550 Q403 543 359 478 L330 480 364 459')
  oval('f8972d',410,383,54,46)
  oval('ffdf86',410,378,52,44)
  oval(brown,412,376,47,39)
  oval(white,412,379,43,34)
})
// A glance at the evidence
for(const x of [392,592]){
  oval(ink,x+3,376,28,35)
  oval('844226',x+3,381,23,27)
  oval('201923',x+1,372,21,27)
  oval(white,x-6,359,8);oval(white,x+13,380,3.5)
}
pair(()=>{
  path(ink,'361 381 C361 322 450 319 461 372 Q452 339 410 342 Q375 343 361 381')
  path('fa9741','355 419 Q403 399 434 425 Q395 440 355 419')
  path(light,'368 327 Q387 291 425 296 Q451 299 443 317 Q440 327 414 317 Q392 312 368 327')
})
path(brown,'367 313 Q391 280 425 284 Q444 287 437 299 Q433 305 418 299 Q397 292 367 313 M579 313 Q577 301 595 301 Q631 304 648 333 Q624 314 593 317 Q582 321 579 313')
// Muzzle, little smile and glossy nose
oval(rust,512,490,92,59)
oval(cream,512,487,87,55)
oval(ink,512,474,94,26)
path(cream,'512 357 Q526 367 538 396 C587 389 647 434 614 477 Q576 525 512 476 Q448 525 410 477 C377 434 437 389 486 396 Q498 367 512 357')
path('fffbdf','512 380 Q538 409 556 406 Q617 414 614 456 Q605 490 560 486 L512 469 464 486 Q419 490 410 456 Q407 414 468 406 Q486 409 512 380')
path(ink,'507 445 517 445 516 471 Q574 514 614 461 Q597 529 512 483 Q427 529 410 461 Q450 514 508 471')
pair(()=>{
  oval('ac6637',443,446,4);oval('ac6637',458,461,3);oval('ac6637',435,461,2.7)
})
path(ink,'458 418 C455 384 569 384 566 418 Q563 449 512 461 Q461 449 458 418')
path('55373a','464 415 C462 389 562 389 560 415 Q550 433 512 433 Q474 433 464 415')
path('a87e68','478 412 Q488 396 531 403 Q546 409 530 411 Q498 409 484 416 Q475 418 478 412')
oval(ink,482,429,10,6);oval(ink,542,429,10,6)
// A strand still stuck to the lip
path('688996','579 490 Q573 501 580 515 C574 516 574 531 579 538 Q566 547 578 561 Q575 582 601 585 Q612 601 634 588 Q666 589 666 555 Q675 532 651 516 Q644 511 634 516 Q621 506 610 512 L603 510 Q598 502 602 482')
path(white,'583 489 Q576 505 593 528 L614 535 Q592 511 598 484')
puff(602,528,19);puff(623,551,38);puff(643,535,18);puff(620,575,12)
oval(white,584,521,5);oval(white,664,571,7)
// Ripped cushion
oval('9d483a',141,937,186,31)
path('0b3b49','-10 732 Q12 701 59 723 L129 701 133 754 194 709 177 767 243 766 Q291 777 300 851 L328 907 Q248 982 -10 937')
path('10828b','-10 739 Q12 709 59 731 L121 712 131 769 181 728 166 775 243 774 Q286 791 292 856 L316 905 Q249 970 -10 929')
path('31bcae','-10 739 Q12 709 59 731 L121 712 131 769 181 728 166 775 243 774 Q286 791 292 856 L316 905 Q143 893 -10 871')
path('7ae4c5','0 861 Q137 897 316 905 Q177 908 0 870')
path('123b4b','9 743 59 754 97 732 113 785 148 773 139 798 225 780 189 810 237 826 144 815 117 841 84 808 35 825 56 792')
puff(121,761,36);puff(159,785,31);puff(181,754,16)
puff(95,772,38);puff(129,797,28);puff(57,743,39)
puff(72,725,45);puff(56,709,28);puff(87,673,14)
path('61d4b7','141 820 189 810 237 826 210 860')
for(const [x,y,r] of [[13,934,66],[97,958,42],[159,975,49],[298,928,34],[831,909,70],[943,875,89],[1012,912,88],[715,962,26],[532,953,13],[359,992,11],[789,996,14]]) puff(x,y,r)
// Halo of batting
for(let i=0;i<70;i++){
  const t=i*Math.PI/35
  oval('ffc654',512+Math.cos(t)*162,123+Math.sin(t)*36,22)
}
for(let i=0;i<72;i++){
  const t=i*Math.PI/36
  oval('fff1aa',512+Math.cos(t)*162,120+Math.sin(t)*36,18+rand()*6)
}
for(let i=0;i<80;i++){
  const t=i*Math.PI/40
  oval(white,512+Math.cos(t)*163,117+Math.sin(t)*36,11+rand()*10)
}
for(const [x,y,r] of [[39,100,14],[191,191,21],[312,92,8],[274,237,11],[747,216,19],[864,113,28],[982,186,9],[959,460,13],[799,702,22],[977,619,10],[197,668,12],[29,364,10],[679,54,6],[449,171,5]]) puff(x,y,r)
for(let i=0;i<80;i++){
  const x=rand()*1024,y=rand()*1024
  if((x<265||x>759||y<190||y>918)) oval(white,x,y,1+rand()*4)
}
for(const [x,y,r] of [[138,126,31],[261,162,13],[318,194,33],[391,65,15],[719,106,31],[831,249,24],[949,72,15],[243,563,10],[771,602,20],[207,627,24]]) star(x,y,r)

// Box-filter samples into RGB scanlines. PNG Sub filtering keeps flats compact.
function chunk(name,data){
  const out=Buffer.alloc(data.length+12)
  out.writeUInt32BE(data.length)
  out.write(name,4)
  data.copy(out,8)
  out.writeUInt32BE(crc32(out.subarray(4,-4)),out.length-4)
  return out
}
const raw=Buffer.alloc(N*(1+N*3))
let offset=0
for(let y=0;y<N;y++){
  raw[offset++]=1
  let R=0,G=0,B=0
  for(let x=0;x<N;x++){
    let r=0,g=0,b=0
    for(let j=0;j<S;j++) for(let i=0;i<S;i++){
      const p=pixels[(y*S+j)*W+x*S+i]
      r+=p>>>16;g+=(p>>>8)&255;b+=p&255
    }
    r=Math.round(r/S/S);g=Math.round(g/S/S);b=Math.round(b/S/S)
    raw[offset++]=r-R;raw[offset++]=g-G;raw[offset++]=b-B
    R=r;G=g;B=b
  }
}
const header=Buffer.alloc(13)
header.writeUInt32BE(N);header.writeUInt32BE(N,4);header[8]=8;header[9]=2
const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
  chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))])
const dir=process.env.OUTPUT_DIR || '/output'
mkdirSync(dir,{recursive:true})
writeFileSync(join(dir,'entry.png'),png)
