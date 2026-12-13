import '../styles/landscape.css'

// Each group of pines follows a shoreline. The three numbers are x, ground level and scale.
const nearTrees = [
  [134, 226, .43], [158, 221, .32], [186, 223, .6], [206, 224, .78],
  [230, 229, .42], [253, 230, .55], [265, 232, .35], [283, 237, .3],
  [533, 224, .23], [555, 219, .38], [575, 220, .48], [586, 213, .28],
  [611, 212, .83], [631, 206, .56], [662, 208, 1.18], [686, 211, .82], [703, 209, 1.45],
]
const farTrees = [
  [228, 176, .22], [238, 179, .28], [248, 179, .16], [258, 180, .32],
  [279, 184, .24], [289, 184, .15], [293, 183, .27], [304, 185, .12],
  [309, 185, .19], [320, 187, .14], [329, 188, .18], [345, 189, .12],
  [555, 174, .12], [567, 172, .17], [577, 172, .19], [585, 171, .27],
  [604, 169, .26], [611, 166, .32], [622, 167, .19], [638, 165, .42], [651, 165, .3],
]
function Pines({ trees }) {
  return trees.map(([x, y, scale]) =>
    <use key={x} href="#pine" transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'} />)
}

export default function Landscape() {
  return <svg className="scenery" viewBox="0 0 700 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="var(--zenith)" />
        <stop offset=".42" stopColor="var(--haze)" />
        <stop offset=".71" stopColor="var(--horizon)" />
      </linearGradient>
      <radialGradient id="glow">
        <stop stopColor="var(--glow)" />
        <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="water" x2="0" y2="1">
        <stop stopColor="var(--lake)" />
        <stop offset="1" stopColor="var(--deep-water)" />
      </linearGradient>
      <path id="pine" d="M0-110L-5-88L-3-90L-10-73L-5-76L-8-67L-14-59L-7-62L-11-53L-18-45L-10-48L-14-39L-21-31L-11-34L-16-24L-25-14L-14-18L-28-4L-3-8V3H3V-8L27-4L16-18L24-14L13-28L11-34L21-31L13-44L9-49L18-45L10-56L8-63L14-59L6-75L10-73L4-90L5-88Z" />
      <path id="spark" d="M0-5Q.6-.5 4 0Q.6.4 0 5Q-.6.4-4 0Q-.6-.5 0-5Z" />
    </defs>
    <path fill="url(#sky)" d="M0 0H700V240H0Z" />
    <ellipse cx="449" cy="106" rx="245" ry="158" fill="url(#glow)" />
    <g className="night-sky" fill="#fff4dd">
      <path stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"
        d="M96 46h.1M199 82h.1M292 47h.1M261 30h.1M323 13h.1M372 65h.1M415 24h.1M504 37h.1M552 12h.1M564 58h.1M648 37h.1M597 26h.1M686 16h.1M347 89h.1" />
      <use href="#spark" x="337" y="37" /><use href="#spark" x="538" y="73" />
      <use href="#spark" x="216" y="51" /><use href="#spark" x="619" y="47" />
    </g>
    <circle cx="449" cy="85" r="54" fill="var(--orb)" opacity=".13" />
    <circle cx="449" cy="85" r="42" fill="var(--orb)" opacity=".27" />
    <circle cx="449" cy="85" r="34" fill="var(--orb)" />
    <g className="day-sky">
      <path fill="#fff" opacity=".49" d="M124 77Q161 68 195 70Q216 57 248 62Q263 48 287 59Q298 55 325 69L372 75ZM488 56Q517 45 536 46Q553 32 581 44L610 49L642 54ZM347 104Q377 95 410 99L451 103Z" />
      <path stroke="#60528d" strokeWidth="2.2" strokeLinecap="round" fill="none"
        d="M318 86q7-2 12 5q3-8 11-9M352 63q6 0 9 5q3-6 9-6M365 87q4-1 8 3q1-4 6-5" />
    </g>
    <path fill="var(--ridge-far)" d="M67 95L163 128L230 106L251 108L292 95L351 126L404 110L448 130L482 116L499 117L571 74L605 95L619 90L685 108L700 119V189H0Z" />
    <path fill="var(--ridge)" d="M100 104L189 101L218 115L251 109L287 127L313 128L383 151L415 136L453 147L505 115L522 117L573 96L591 98L656 66L700 87V191H0Z" />
    <path fill="var(--slope)" d="M0 125Q90 112 178 142L242 125L301 141L319 139L386 161L436 157L491 161L519 149L545 144L566 135L610 127L700 85V189H0Z" />
    <path fill="var(--bank)" d="M0 136Q120 123 183 146T269 153Q334 154 388 168H475Q513 165 549 155T609 145L700 119V186H0Z" />
    <path fill="url(#water)" d="M0 168H700V240H0Z" />
    <path fill="var(--shine)" opacity=".87" d="M408 168H496L467 170L484 172H420L438 170ZM416 175H474L465 177H442L455 179H423L428 177ZM438 182H486L457 184L439 183ZM407 188H470L438 191L423 189ZM446 194H478L457 196H428ZM420 201H460L454 203H430ZM441 209H480L449 211ZM416 216H449L438 218ZM425 225H472L458 227Z" />
    <path stroke="var(--shine)" opacity=".65" strokeWidth="1.5" strokeLinecap="round"
      d="M383 176h14M489 179h32M375 188h21M397 197h13M487 199h22M389 206h31M428 209h5M476 213h11M447 220h23M369 216h35M397 231h22" />
    <g fill="var(--trees)">
      <Pines trees={farTrees} />
      <path d="M700 140Q632 146 602 161T520 176Q569 183 700 178ZM0 152Q102 143 180 159T281 177Q333 182 380 192Q257 201 0 213Z" />
    </g>
    <g fill="var(--foreground)">
      <Pines trees={nearTrees} />
      <path d="M0 210C72 179 160 208 216 217S295 233 372 240H0ZM450 240Q519 226 563 213T636 200Q666 183 700 178V240Z" />
    </g>
  </svg>
}
