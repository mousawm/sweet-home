// Sweet Home — the card's styles (one stylesheet in the card's shadow root)
export const CSS = `
:host{display:block;--sat:var(--safe-area-inset-top,env(safe-area-inset-top,0px));--ink:255,255,255;--s1:8,12,24;--s2:10,15,30;--s3:13,19,36;--hi:#fff;--sheet:#0f172a;--bg:#060a14;--panel:rgba(17,24,43,.58);--panel2:rgba(var(--ink),.04);--line:rgba(var(--ink),.08);--tx:#e7ecf6;--mu:#8b97b2;--teal:#2dd4bf;--amber:#fbbf24;--rose:#fb7185;--violet:#a78bfa;--blue:#60a5fa;--green:#34d399;
  font-family:Inter,'Segoe UI',Roboto,system-ui,sans-serif;color:var(--tx);-webkit-font-smoothing:antialiased}
*{box-sizing:border-box}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
ha-icon{--mdc-icon-size:20px;display:inline-flex}
small{font-size:max(.62em,9px);font-weight:500;opacity:.7;margin-left:2px} /* units (kW, °C): never under 9 px (beside small numbers they were 6.5 px, unreadable) */
.app,.sbpage{background:radial-gradient(1200px 700px at 15% -10%,#17305e 0%,transparent 60%),radial-gradient(900px 600px at 100% 10%,#3b1b52 0%,transparent 55%),radial-gradient(900px 700px at 50% 120%,#0d3b44 0%,transparent 60%),var(--bg)}
.app{position:relative;min-height:100vh;overflow:clip;padding:calc(22px + var(--bar,0px)) 26px 10px}
/* the aurora stays still on every device: drifting, it made the page redraw every frame, forever, and with it the
   frosted glass of every card above it (most of a PC's graphics work while the dashboard was just open) */
.aurora{position:absolute;border-radius:50%;filter:blur(90px);opacity:.35;pointer-events:none}
.a1{width:520px;height:520px;background:#2563eb;top:-160px;left:20%}
.a2{width:420px;height:420px;background:#9333ea;top:30%;right:-140px}
.a3{width:460px;height:460px;background:#0d9488;bottom:-200px;left:-120px}
@media (hover:none){.tile:active,.ibtn:active,.pick:active,.opt:active,.gl:active,.abtn:active{filter:brightness(1.3)}.tb:active .ti{transform:scale(.86)}} /* a tab's icon dips instead: brightened, the tab flashed white as it opened */
/* phones: no grey rectangle from the browser on a tap (it ignores rounded corners); the card's own press effect shows instead */
:host{-webkit-tap-highlight-color:transparent}
@media (hover:none){:host([look=light]) :is(.tile,.ibtn,.pick,.opt,.gl,.abtn):active{filter:brightness(.93)}:is(.tile,.abtn,.lrow,.mrow,.valve,.dev,.go):active{transform:scale(.97);transition:transform .1s}}
@media (pointer:coarse){.fl.act{animation-timing-function:steps(8)}.pulse,.valve.on .drops{animation-timing-function:steps(6)}.np.playing .eq i{animation-timing-function:steps(4)}.car.charging .cbarf{animation-timing-function:steps(12)}} /* battery: looping effects in steps (fewer redraws) on phones / tablets */
.top{position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:18px;flex-wrap:wrap}
.greet{font-size:15px;color:var(--mu);font-weight:500;letter-spacing:.2px}
.clock{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
.clock #time{font-size:52px;font-weight:700;letter-spacing:-2px;line-height:1.05;background:linear-gradient(120deg,#fff 30%,#a5b4fc 70%,#5eead4);-webkit-background-clip:text;background-clip:text;color:transparent}
.clock .date{font-size:16px;color:var(--mu);font-weight:500}
/* the gradient is painted inside the clock's box only: room below the line for letters that go under it (Arabic "ص" / "م"), taken back with a negative margin so nothing moves */
.clock #time{padding-bottom:.2em;margin-bottom:-.2em}
.hdr-right{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end}
.chip{display:flex;align-items:center;gap:8px;height:42px;box-sizing:border-box;padding:0 14px 0 7px;padding-inline:7px 14px;border-radius:999px;background:var(--panel);border:1px solid var(--line);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap}
.chip>ha-icon{--mdc-icon-size:16px;width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;color:var(--c,var(--mu));background:color-mix(in srgb,var(--c,#94a3b8) 18%,transparent)}
.chip.big{padding:0 15px 0 7px;padding-inline:7px 15px;gap:8px}.chip.big>ha-icon{--mdc-icon-size:20px;--c:#fde68a}.chip.big div{display:flex;flex-direction:column;line-height:1.05}.chip.big b{font-size:14.5px}.chip.big span{font-size:10.5px;color:var(--mu);text-transform:capitalize}
.chip.warn{--c:var(--rose);border-color:rgba(251,113,133,.45);background:rgba(244,63,94,.14)}
.chip.good{--c:var(--green)}
.amber{color:var(--amber)!important}.green{color:var(--green)!important}.blue{color:var(--blue)!important}
.persons{display:flex;gap:-6px;margin-left:4px}
.person{position:relative;width:42px;height:42px;box-sizing:border-box;border-radius:50%;background:linear-gradient(135deg,#6366f1,#14b8a6);display:grid;place-items:center;font-weight:700;border:2px solid #0b1222;cursor:pointer;margin-left:-6px}
.person img{width:100%;height:100%;border-radius:50%;object-fit:cover}
.person i{position:absolute;right:-1px;bottom:-1px;width:12px;height:12px;border-radius:50%;border:2px solid #0b1222;background:#64748b}
.person.home i{background:var(--green);box-shadow:0 0 8px var(--green)}
.person.away{filter:grayscale(.7);opacity:.75}

.app{container:app/inline-size}
/* tabs */
.tabs{position:sticky;top:calc(8px + var(--sat));z-index:6;display:flex;gap:6px;padding:6px;margin:0 0 18px;border-radius:20px;background:rgba(var(--s3),.72);border:1px solid var(--line);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);overflow-x:auto;scrollbar-width:none;box-shadow:0 12px 30px -16px rgba(0,0,0,.7)}
.tabs::-webkit-scrollbar{display:none}
.tb{position:relative;display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:14px;font-size:13px;font-weight:600;color:var(--mu);white-space:nowrap;transition:background .25s;flex:none}
.tb ha-icon{--mdc-icon-size:19px}
/* the icon and the label fade themselves, not the button: a lit tab has colors of its own on them, so when it opened they
   dropped to the button's color while that was still fading (a flash of grey / white before the open tab's color) */
.tb .ti ha-icon,.tb .tl{transition:color .25s,filter .25s}
.tb .ti{transition:transform .2s cubic-bezier(.2,.8,.2,1)}
@media (hover:hover){.tb:hover{color:var(--tx);background:rgba(var(--ink),.05)}}
/* the open tab's highlight (fill, outline and glow) is one layer behind the tabs' icons and labels; on a tab change it
   glides over from the tab before (card.js, _tabGlide). Themes style .tb.on::before; .tb.on holds only the text's color */
.tb.on{color:var(--hi);background:none}
.tb.on::before{content:'';position:absolute;top:0;left:0;width:100%;height:100%;z-index:-1;border-radius:inherit;pointer-events:none;background:linear-gradient(135deg,rgba(99,102,241,.42),rgba(20,184,166,.3));box-shadow:inset 0 0 0 1px rgba(var(--ink),.13),inset 0 1px 0 rgba(var(--ink),.1),0 2px 9px -4px rgba(99,102,241,.75)}
/* the tab's icon carries its signals: a counter on its corner (needs attention; the opposite corner in Arabic, with a
   cut-out ring in the bar's color) or a soft glow in the tab's color (something running; on the open tab the
   icon takes the open tab's own color, and the glow with it: it is always drawn in the icon's color) */
.tb .ti{position:relative;display:grid;place-items:center;line-height:0}
.tb .bd{position:absolute;top:-8px;inset-inline-end:-10px;font-style:normal;min-width:17px;height:17px;padding:0 4px;box-sizing:border-box;border-radius:9px;display:grid;place-items:center;font-size:10px;line-height:1;font-weight:700;font-variant-numeric:tabular-nums;color:#0b1222;background:#cbd5e1;box-shadow:0 0 0 2px rgb(var(--s3));pointer-events:none}
:host([tabbadge=bottom]) .tb .bd{top:auto;bottom:-8px}
.tb.glow .ti ha-icon{filter:drop-shadow(0 0 4px color-mix(in srgb,var(--gc) var(--gl,45%),transparent))}
/* --gc: the glow's color, the same as the icon's (written out, not currentColor: browsers can't fade a mix with that, the
   glow went out for the length of the fade). Stronger on the open tab, whose fill has nearly the same color */
.tb{--gc:var(--g)}.tb.on{--gc:var(--hi);--gl:95%}
.tb.glow:not(.on) .ti ha-icon{color:var(--g)}
.tb.glow:not(.on) .tl{color:color-mix(in srgb,var(--g) 70%,var(--mu))}
:host([look=light]) .tb.glow .ti ha-icon{filter:none}
.bd.warn{background:var(--rose);color:#fff}.bd.info{background:var(--blue)}.bd.good{background:var(--green)}.bd.pink{background:#f472b6}
.tab{display:none;animation:tabin .35s ease}
.tab.on{display:block}
@keyframes tabin{from{opacity:0;transform:translateY(8px)}}
.tab.from-next{animation:tabnext .3s ease}.tab.from-prev{animation:tabprev .3s ease}
[dir=rtl] .tab.from-next{animation-name:tabprev}[dir=rtl] .tab.from-prev{animation-name:tabnext} /* right to left: the next tab slides in from the left */
@keyframes tabnext{from{opacity:0;transform:translateX(40px)}}@keyframes tabprev{from{opacity:0;transform:translateX(-40px)}}
/* safety alerts (panels/safety.js): under the tab bar on every tab, in sight while the page scrolls */
.safety{position:sticky;top:calc(var(--tabh,58px) + 14px + var(--sat));z-index:5;display:flex;flex-direction:column;gap:6px;margin:0 0 18px}.safety:empty{display:none}
.sfrow{--c:var(--rose);display:flex;align-items:center;gap:12px;min-height:44px;padding:9px 10px 9px 14px;padding-inline:14px 10px;border-radius:16px;border:1px solid var(--c);background:linear-gradient(color-mix(in srgb,var(--c) 26%,transparent),color-mix(in srgb,var(--c) 26%,transparent)),rgb(var(--s2));box-shadow:0 12px 30px -16px rgba(0,0,0,.7);cursor:pointer;text-align:start}
.sfrow.leak{--c:var(--blue)}.sfrow>ha-icon{--mdc-icon-size:24px;color:var(--c);flex:none;animation:sfpulse 1.2s ease-in-out infinite alternate}
.sfrow .m2{flex:1;min-width:0}.sfrow b{display:block;font-size:14.5px;font-weight:700;color:var(--tx);overflow-wrap:anywhere}.sfrow small{display:block;font-size:12px;color:var(--tx);opacity:.8;margin:1px 0 0}
.sfrow .ibtn{flex:none;color:var(--tx)}.sfrow:focus-visible{outline:2px solid var(--tx);outline-offset:2px}
@media (pointer:coarse){.sfrow .ibtn{width:44px;height:44px}}
:host([saver]) *,:host([saver]) *::before,:host([saver]) *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
:host([saver]) .tabs,:host([saver][theme=winter][theme]) .tabs,:host([saver][theme=carbon][theme]) .tabs{background-color:rgb(var(--s3))}:host([saver][saver][saver]) :is(.drawer,.drawer .dh){background-color:rgb(var(--s2))}:host([saver]) :is(.lvls,.rpbar,.blbl){background-color:rgba(var(--s1),.92)}
:host([rest]) :is(.spin-fan_only,.spin-cool) ha-icon,:host([rest]) :is(.fl,.wave,.cbarf,.drops,.cport),:host([rest]) :is(.opens,.vbat,.cabin,.apsvg,.firesvg,.eq,.xsnow) *,:host([rest]) .xsnow::before,:host([rest]) .xsnow::after,:host([rest]) .card::after{animation-play-state:paused!important}
@keyframes sfpulse{to{opacity:.45}}@media (prefers-reduced-motion:reduce){.sfrow>ha-icon{animation:none}}
/* a phone's status bar (clock, battery) lies over the page in the Home Assistant app (--sat: its height, from Home Assistant): the tab bar stops under it.
   With Home Assistant's own top bar hidden (the bar attribute, src/panels/statusbar.js) the card's page reaches up behind the clock (--up: how far down it
   starts), and a strip there (.sbar) hides the cards that scroll by: it shows the page's own background (.sbpage), which moves with the page */
:host([bar]){--bar:var(--sat);position:relative;margin-top:calc(-1*var(--up,0px))}
.sbw{display:none;position:absolute;inset:0;z-index:50;pointer-events:none;container-type:size;color:var(--bg)}:host([bar]) .sbw{display:block}
.sbar{position:sticky;top:0;height:calc(var(--sat) + min(8px,var(--sat)));overflow:clip;-webkit-mask-image:linear-gradient(#000 var(--sat),transparent);mask-image:linear-gradient(#000 var(--sat),transparent)}
.sbpage{position:relative;height:100cqh;overflow:clip}@supports (animation-timeline:scroll()){.sbpage{animation:sbpage linear both;animation-timeline:scroll(root)}:host([bar=fixed]) .sbpage,:host([theme=frieren][look=light]) .sbpage{animation:none}} /* (Frieren's bright clouds would pass behind white icons: the top of its sky stays) */@keyframes sbpage{to{transform:translateY(calc(100vh - 100cqh))}}
.home-grid{display:grid;gap:18px;grid-template-columns:minmax(0,1fr) 340px;align-items:start}
.tgrid{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));align-items:start}
.alerts{grid-column:1/-1}.alerts:empty{display:none}
.acard .ch>ha-icon{color:var(--rose)}.acard .mrow{cursor:pointer}
.alsec{display:flex;align-items:center;gap:6px}.alsec:first-of-type{margin-top:4px}.alsec ha-icon{--mdc-icon-size:14px}.alsec i{font-style:normal;margin-left:auto;font-size:10.5px;padding:1px 7px;border-radius:999px;background:rgba(244,63,94,.18);color:#fecdd3;letter-spacing:0}
.almore{width:100%;padding:7px;border-radius:10px;font-size:11.5px;color:var(--teal);background:var(--panel2);border:1px dashed var(--line);margin-bottom:6px}
.wrow .rbtn,.swr .rbtn{display:flex;align-items:center;gap:4px;margin-left:6px;padding:5px 9px;border-radius:9px;font-size:11px;font-weight:600;background:rgba(244,63,94,.18);border:1px solid rgba(244,63,94,.45);color:#fecdd3}
.wrow .rbtn ha-icon,.swr .rbtn ha-icon{--mdc-icon-size:14px;color:#fecdd3}
.wrow .ubtn{background:rgba(45,212,191,.16);border-color:rgba(45,212,191,.45);color:#99f6e4}.wrow .ubtn ha-icon{color:#99f6e4}.wrow .rbtn.confirm,.swr .rbtn.confirm{position:relative}
.tgrid.sec{grid-template-columns:minmax(300px,380px) minmax(0,1fr)}
.tgrid.wide1{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)}
/* glance */
.glance{display:grid;grid-template-columns:1fr 1fr;gap:8px}
/* Calendar: the header badge (lit in the event's color while something is due), the At a glance tile and the event rows */
.chip.calchip>span{display:block;max-width:260px;overflow:hidden;text-overflow:ellipsis}
.chip.calchip.due{border-color:color-mix(in srgb,var(--c) 55%,transparent);background:color-mix(in srgb,var(--c) 14%,transparent)}
.gl.due{border-color:color-mix(in srgb,var(--c) 45%,transparent);background:color-mix(in srgb,var(--c) 8%,transparent)}.gl.due em{color:var(--c)}
.calrow .cali{font-style:normal;width:30px;height:30px;flex:none;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 16%,transparent)}.calrow .cali ha-icon{--mdc-icon-size:17px;color:var(--c)}
.calrow.due{border-color:color-mix(in srgb,var(--c) 50%,transparent);background:color-mix(in srgb,var(--c) 9%,transparent)}.calrow.due b{color:var(--c)}
:host([look=light]) :is(.calrow.due b,.gl.due em,.calrow .cali ha-icon,.chip.calchip>ha-icon,#calendar .ch .pill){color:color-mix(in srgb,var(--c) 60%,#000)}
/* the Calendar tab: the Calendar card (wider) beside the To-do card; one of them alone takes the whole width */
.calg{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start}
.calg>#calendar{flex:2 1 560px;container:cw/inline-size}.calg>#todo{flex:1 1 320px}
/* ‹ › Today · the month / week / day · Month | Week | Day · + */
.cwbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.cwnav{display:flex;align-items:center;gap:6px}.cwnav .ibtn{width:34px;height:34px}[dir=rtl] .cwnav ha-icon{transform:scaleX(-1)}
.cwtoday{height:34px;padding:0 12px;border-radius:12px;border:1px solid var(--line);background:var(--panel2);font-size:12.5px;font-weight:600}
.cwtitle{flex:1;margin:0;font-size:16px;font-weight:700;min-width:140px;display:flex;align-items:center;gap:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cwtitle .spin{--mdc-icon-size:16px;color:var(--mu);animation:spin 1s linear infinite}
.seg.cwseg button{padding:6px 10px}.seg.cwseg button ha-icon{--mdc-icon-size:16px}
.cwadd{background:color-mix(in srgb,var(--teal) 18%,transparent);border-color:color-mix(in srgb,var(--teal) 45%,transparent);color:var(--teal)}
@container cw (max-width:560px){.cwtitle{order:-1;flex-basis:100%;font-size:15px}.cwbar{gap:8px}.seg.cwseg{margin-inline-start:auto}.seg.cwseg button span{display:none}}
/* the calendars, each shown / hidden with its chip (also the calendar picked in the New event form, and the to-do lists) */
.cwcals{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.cwcal{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 11px;border-radius:999px;border:1px solid var(--line);background:var(--panel2);font-size:12px;color:var(--mu);max-width:100%}
.cwcal span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cwcal i{width:10px;height:10px;border-radius:50%;flex:none;border:2px solid var(--c);box-sizing:border-box}
.cwcal.on{color:var(--tx);border-color:color-mix(in srgb,var(--c) 55%,transparent);background:color-mix(in srgb,var(--c) 13%,transparent)}.cwcal.on i{background:var(--c)}
.cwcal b{font-size:11px;padding:0 6px;border-radius:999px;background:rgba(var(--ink),.08);font-variant-numeric:tabular-nums}
/* the month: 7 columns, a few events per day (dots on narrow cards), the day picked and today marked */
.cwmonth{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--panel2)}
.cwwd,.cwwk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.cwwd span{padding:8px 6px;font-size:10.5px;text-transform:uppercase;letter-spacing:.8px;color:var(--mu);text-align:center;border-bottom:1px solid var(--line)}
.cwwk+.cwwk{border-top:1px solid var(--line)}
.cwd{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:2px;min-height:88px;padding:5px 4px 6px;text-align:start;min-width:0;transition:background .15s}
.cwd+.cwd{border-inline-start:1px solid var(--line)}
@media (hover:hover){.cwd:hover{background:rgba(var(--ink),.04)}}
.cwd>b{align-self:flex-start;min-width:24px;height:24px;padding:0 5px;border-radius:12px;display:grid;place-items:center;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
.cwd.out>b,.cwd.out .cwevs{opacity:.4}
.cwd.today>b{background:var(--teal);color:#04342c}
.cwd.chosen{background:color-mix(in srgb,var(--teal) 9%,transparent);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--teal) 55%,transparent)}
.cwevs{display:flex;flex-direction:column;gap:2px;min-width:0}
.cwe{display:block;font-style:normal;font-size:10.5px;line-height:1.35;padding:1px 5px;border-radius:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--tx);min-width:0;text-align:start}
.cwe em{font-style:normal;color:var(--c);font-weight:600}
.cwe:not(.ad){padding-inline-start:12px;position:relative}.cwe:not(.ad)::before{content:'';position:absolute;inset-inline-start:4px;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:var(--c)}
.cwe.ad{background:color-mix(in srgb,var(--c) 26%,transparent);border-inline-start:3px solid var(--c)}
.cwmore{font-style:normal;font-size:10px;color:var(--mu);padding:0 5px}
@container cw (max-width:560px){
  .cwd{min-height:58px;align-items:center;padding:4px 2px}.cwd>b{align-self:center}
  .cwevs{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:3px}
  .cwevs .cwe{width:6px;height:6px;padding:0;border:0;border-radius:50%;font-size:0;background:var(--c)}.cwevs .cwe::before{display:none}
  .cwmore{font-size:9px;padding:0}
}
.cwsel{margin-top:14px}
.cwdesc{white-space:pre-wrap;font-size:12.5px;line-height:1.5;padding:10px 12px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);margin-bottom:6px;overflow-wrap:anywhere}
.cwdel{color:var(--rose);margin-top:8px;justify-content:center}.cwdel ha-icon{color:var(--rose)}.cwdel span{flex:none}
/* the week / day: an hour grid that scrolls, all-day events on top, today's column and the time now marked */
.cwtg{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--panel2)}
.cwrow{display:grid;grid-template-columns:46px repeat(var(--n),minmax(0,1fr))}
.cwth{border-bottom:1px solid var(--line)}
.cwhd{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;min-width:0}.cwhd span{font-size:10.5px;color:var(--mu);text-transform:uppercase;letter-spacing:.6px}
.cwhd b{min-width:26px;height:26px;border-radius:13px;display:grid;place-items:center;font-size:13px;font-variant-numeric:tabular-nums}.cwhd.today b{background:var(--teal);color:#04342c}
.cwad{border-bottom:1px solid var(--line)}.cwgut{font-size:9.5px;color:var(--mu);padding:6px 4px;text-align:center;line-height:1.2}
.cwadc{display:flex;flex-direction:column;gap:2px;padding:4px 2px;min-width:0;border-inline-start:1px solid var(--line)}
.cwscroll{max-height:540px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}
.cwgrid{position:relative;height:calc(24 * var(--hr));background-image:repeating-linear-gradient(to bottom,transparent 0 calc(var(--hr) - 1px),var(--line) calc(var(--hr) - 1px) var(--hr))}
.cwhours{position:relative}.cwhours span{position:absolute;inset-inline-end:6px;transform:translateY(-50%);font-size:10px;color:var(--mu);white-space:nowrap;font-variant-numeric:tabular-nums}
.cwcol{position:relative;border-inline-start:1px solid var(--line);min-width:0}.cwcol.today{background:color-mix(in srgb,var(--teal) 5%,transparent)}
.cwev{position:absolute;cursor:pointer;inset-inline-start:calc(var(--l) * 100% + 1px);width:calc(var(--w) * 100% - 3px);display:flex;flex-direction:column;gap:1px;padding:3px 5px;border-radius:7px;overflow:hidden;text-align:start;
  background:color-mix(in srgb,var(--c) 28%,var(--sheet));border-inline-start:3px solid var(--c);font-size:11px;line-height:1.25;z-index:1}
.cwev b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cwev span{font-size:10px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cwtg .cwev.short{padding-block:0;justify-content:center}
@media (hover:hover){.cwev:hover{filter:brightness(1.15);z-index:2}}
.cwnow{position:absolute;left:0;right:0;height:2px;background:var(--rose);z-index:3;pointer-events:none}.cwnow::before{content:'';position:absolute;inset-inline-start:-4px;top:-3px;width:8px;height:8px;border-radius:50%;background:var(--rose)}
.cwtg.one .cwev{font-size:12.5px;padding:5px 9px}.cwtg.one .cwev span{font-size:11.5px}
@media (max-width:860px){.cwscroll{max-height:62vh}}
/* the New event form */
.cfl{display:flex;flex-direction:column;gap:5px;margin-bottom:10px;font-size:11.5px;color:var(--mu)}
.cfl input,.cfrow input{width:100%;min-width:0;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--panel2);color:var(--hi);font:inherit;font-size:14px;color-scheme:dark}
:host([look=light]) :is(.cfl,.cfrow,.tdadd) input{color-scheme:light}
.cfl input:focus,.cfrow input:focus,.tdadd input:focus{outline:2px solid color-mix(in srgb,var(--teal) 55%,transparent);outline-offset:0}
.cfcals{margin-bottom:10px}
.cftog{margin-bottom:10px}.cftog.on{background:color-mix(in srgb,var(--teal) 12%,transparent);border-color:color-mix(in srgb,var(--teal) 45%,transparent)}.cftog ha-icon{--mdc-icon-size:26px;color:var(--mu)}.cftog.on ha-icon{color:var(--teal);filter:none}
.cfrow{display:grid;grid-template-columns:64px minmax(0,1.3fr) minmax(0,1fr);align-items:center;gap:8px;margin-bottom:10px}.cfrow>span{font-size:11.5px;color:var(--mu)}
.cfrow input:only-of-type{grid-column:2 / -1}
/* the To-do card */
.tdadd{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.tdadd>input[data-todof=text]{flex:1 1 180px}.tdwhen{display:flex;gap:8px;flex:1 1 230px;min-width:0}
.tdadd input{flex:1;min-width:0;padding:9px 12px;border-radius:12px;border:1px solid var(--line);background:var(--panel2);color:var(--hi);font:inherit;font-size:13.5px;color-scheme:dark}
.tdadd input[type=date]{flex:1 1 140px}.tdadd input[type=time]{flex:1 1 96px}.tdadd .ibtn{flex:none;background:color-mix(in srgb,var(--teal) 18%,transparent);border-color:color-mix(in srgb,var(--teal) 45%,transparent);color:var(--teal)}
.tdrow{display:flex;align-items:center;gap:10px;padding:8px 10px 8px 6px;padding-inline:6px 10px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);margin-bottom:6px;font-size:13px}
.tdrow .m2{flex:1;min-width:0;overflow-wrap:anywhere}.tdrow .m2 small{display:flex;align-items:center;gap:4px;font-size:11px;color:var(--mu);margin:2px 0 0;opacity:1}.tdrow .m2 small ha-icon{--mdc-icon-size:13px}
.tdck{width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center;color:var(--c)}.tdck ha-icon{--mdc-icon-size:24px}.tdck[disabled]{opacity:.4;cursor:default}
.tdrow.late{border-color:color-mix(in srgb,var(--rose) 45%,transparent);background:color-mix(in srgb,var(--rose) 7%,transparent)}.tdrow.late .m2 small{color:var(--rose)}
.tdrow.today .m2 small{color:var(--amber)}
.tdrow.done .m2{color:var(--mu);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--mu) 60%,transparent)}.tdrow.done .tdck{color:var(--green)}
.tddel{position:relative;width:32px;height:32px;flex:none;border-radius:10px;display:grid;place-items:center;color:var(--mu);opacity:.7;transition:opacity .2s,color .2s}.tddel ha-icon{--mdc-icon-size:18px}
@media (hover:hover){.tddel{opacity:0}.tdrow:hover .tddel,.tddel:focus-visible{opacity:.8}.tddel:hover{color:var(--rose);opacity:1}}
.tddel.confirm{opacity:1;color:var(--rose);background:rgba(244,63,94,.15)}.tddel.confirm::after{left:auto;right:0;transform:none}
/* the Today & tomorrow card (Home tab) and the event pop-up's note where Home Assistant can't delete */
#agenda .aglink{display:flex;align-items:center;gap:10px;flex:1;min-width:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer}#agenda .aglink>ha-icon{--mdc-icon-size:20px;color:var(--teal);background:rgba(45,212,191,.12);padding:7px;border-radius:12px;flex:none}#agenda .aglink:focus-visible{outline:2px solid color-mix(in srgb,var(--teal) 55%,transparent);outline-offset:3px;border-radius:12px}#agenda .ch .agfold{width:32px;height:32px;flex:none}#agenda .ch:last-child{margin-bottom:0}#agenda .agcount{--c:var(--teal)}
.cwloc{cursor:pointer}.cwloc .cwgo{--mdc-icon-size:16px;color:var(--mu);flex:none}#agenda .dsec:first-of-type{margin-top:0}
#agenda .tdrow,#agenda .calrow{margin-bottom:6px}
#agenda .calrow.done{opacity:.5}#agenda .calrow.done .cali{filter:grayscale(1)}
.cwnodel{display:flex;align-items:flex-start;gap:8px;margin-top:10px;font-size:12px;line-height:1.4;color:var(--mu)}.cwnodel ha-icon{--mdc-icon-size:16px;flex:none;margin-top:1px}
.tddh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 0 6px}
.tddone,.tdclear{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mu);padding:4px 6px;border-radius:10px}.tddone ha-icon,.tdclear ha-icon{--mdc-icon-size:17px}[dir=rtl] .tddone ha-icon[icon$=right]{transform:scaleX(-1)}
.tdclear{position:relative;border:1px solid var(--line);background:var(--panel2);padding:4px 10px}
:host([look=light]) :is(.cwe em,.cwcal.on,.tdck){color:color-mix(in srgb,var(--c) 60%,#000)}:host([look=light]) .cwcal.on span{color:var(--tx)}
:host([look=light]) .cwev{background:color-mix(in srgb,var(--c) 22%,#fff)}:host([look=light]) .cwd.today>b,:host([look=light]) .cwhd.today b{color:#fff}
.gl{display:flex;align-items:center;gap:10px;padding:11px;border-radius:16px;background:var(--panel2);border:1px solid var(--line);text-align:start;min-width:0;transition:transform .2s,border-color .2s,background .2s}
@media (hover:hover){.gl:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--c) 45%,transparent);background:color-mix(in srgb,var(--c) 8%,transparent)}}
.gl .gi{width:34px;height:34px;flex:none;border-radius:11px;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}
.gl .gi ha-icon{--mdc-icon-size:18px}
.gl div{display:flex;flex-direction:column;min-width:0;line-height:1.2}
.gl span{font-size:10.5px;color:var(--mu)}.gl b{font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gl em{font-style:normal;font-size:10.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* option chips + picker sheet */
.picks{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.picks.col{flex-direction:column;align-items:stretch;margin:8px 0;gap:8px} /* v1.21.7: the layout class .col (gap 18px) was leaking in */
.picks:empty{display:none}
.pick{display:flex;align-items:center;gap:8px;padding:8px 10px 8px 11px;padding-inline:11px 10px;border-radius:12px;background:rgba(var(--ink),.05);border:1px solid var(--line);font-size:12px;color:var(--mu);transition:border-color .2s,background .2s;min-width:0}
@media (hover:hover){.pick:hover{border-color:rgba(45,212,191,.45);background:rgba(45,212,191,.08)}}
.pick ha-icon{--mdc-icon-size:16px}.pick b{color:var(--hi);font-weight:600;margin-left:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pick .chev{opacity:.6}
.picks:not(.col) .pick b{margin-left:2px}
.sheet-bg{position:fixed;inset:0;overscroll-behavior:contain;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.55);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
.sheet-bg.open{display:flex;animation:shbg .2s ease-out}@keyframes shbg{from{background-color:rgba(2,6,23,0)}}
.sheet{width:min(420px,calc(100% - 32px));max-height:72vh;overflow:auto;padding:16px;border-radius:22px;background:var(--sheet);border:1px solid rgba(var(--ink),.12);box-shadow:0 30px 80px -20px rgba(0,0,0,.8);overscroll-behavior:contain;animation:pop .22s cubic-bezier(.2,.8,.2,1)}
@keyframes pop{from{opacity:0;transform:scale(.96) translateY(10px)}}
.sh-h{display:flex;align-items:center;gap:10px;margin-bottom:12px}.sh-h div{flex:1;display:flex;flex-direction:column}.sh-h b{font-size:16px}.sh-h span{font-size:12px;color:var(--mu)}
.opts{display:flex;flex-direction:column;gap:6px}
[data-act],[data-lp]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}
[data-act].lp,[data-lp].lp{transform:scale(.97);transition:transform .12s}[data-lp] img{pointer-events:none}
.phbtns{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:12px}
.phbtn{display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;border-radius:14px;background:rgba(45,212,191,.12);border:1px solid rgba(45,212,191,.4);color:var(--tx);font-size:13px;font-weight:600;cursor:pointer}
.phbtn ha-icon{color:var(--teal);--mdc-icon-size:18px}.phbtn:active{transform:scale(.97)}
.sh-h img{width:34px;height:34px;border-radius:50%;object-fit:cover}
.sh-h>ha-icon{color:var(--teal)}.sheet .dsec:first-of-type{margin-top:4px}
.trow em{font-style:normal;font-size:11.5px;color:var(--mu)}.trow b{font-size:13px;min-width:44px;text-align:right}.trow ha-icon.ac{color:var(--blue);--mdc-icon-size:15px}
.opt{display:flex;align-items:center;gap:10px;width:100%;padding:13px 14px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);font-size:14px;text-align:start;transition:background .15s}
@media (hover:hover){.opt:hover{background:rgba(var(--ink),.08)}}.opt span{flex:1}
.opt.on{border-color:var(--teal);background:rgba(45,212,191,.14)}.opt.on ha-icon{color:var(--teal)}
/* alarm keypad + toast */
.keypad{width:min(340px,calc(100% - 32px))}
.pin-dots{height:34px;display:flex;align-items:center;justify-content:center;gap:12px;margin:6px 0 2px}
.pin-dots i{width:14px;height:14px;border-radius:50%;background:var(--teal);box-shadow:0 0 10px var(--teal)}
.pin-dots span{letter-spacing:6px;color:rgba(var(--ink),.15);font-size:22px}
.pin-dots.shake{animation:shake .4s}
@keyframes shake{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.pin-msg{min-height:18px;text-align:center;font-size:12px;color:var(--mu);margin-bottom:8px}.pin-msg.bad{color:var(--rose)}
.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.key{height:58px;border-radius:18px;font-size:22px;font-weight:600;background:var(--panel2);border:1px solid var(--line);transition:background .15s,transform .1s}
@media (hover:hover){.key:hover{background:rgba(var(--ink),.09)}}.key:active{transform:scale(.95)}
.key ha-icon{--mdc-icon-size:22px}
.key.k-ok{background:linear-gradient(135deg,#14b8a6,#6366f1);border:0}.key.k-del{color:var(--mu)}
.toast{position:fixed;left:50%;bottom:28px;z-index:70;width:max-content;max-width:min(440px,calc(100vw - 32px));box-sizing:border-box;text-align:center;line-height:1.4;transform:translate(-50%,20px);opacity:0;pointer-events:none;padding:11px 18px;border-radius:14px;font-size:13px;font-weight:600;background:#0f172a;border:1px solid rgba(45,212,191,.5);color:#fff;box-shadow:0 16px 40px -10px rgba(0,0,0,.7);transition:opacity .25s,transform .25s}
.toast.show{opacity:1;transform:translate(-50%,0)}.toast.bad{border-color:rgba(251,113,133,.6)}
.lbl ha-icon.chg{color:var(--green)}.lbl ha-icon.lkd{color:var(--green)}.lbl ha-icon.unl{color:var(--rose)}
.lockrow.good ha-icon,.lockrow.good b{color:var(--green)}
.lockrow.bad{border-color:rgba(251,113,133,.5);background:rgba(244,63,94,.12)}.lockrow.bad ha-icon,.lockrow.bad b{color:var(--rose)}
.mrow.open{border-color:rgba(251,113,133,.5);background:rgba(244,63,94,.12)}.mrow.open ha-icon,.mrow.open b{color:var(--rose)}
/* sliders */
.slrow{display:flex;align-items:center;gap:10px;padding:4px 12px 8px}
.slrow ha-icon{--mdc-icon-size:16px;color:var(--mu)}.slrow em{font-style:normal;font-size:11.5px;font-weight:600;width:36px;text-align:right;color:var(--tx)}
.sl{-webkit-appearance:none;appearance:none;flex:1;height:6px;border-radius:3px;outline:none;background:linear-gradient(90deg,var(--c) var(--p),rgba(var(--ink),.1) var(--p));cursor:pointer}
[dir=rtl] .sl{background:linear-gradient(270deg,var(--c) var(--p),rgba(var(--ink),.1) var(--p))} /* right to left: the slider's thumb starts on the right, so its fill does too */
.sl::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:#fff;border:3px solid var(--c);box-shadow:0 2px 8px rgba(0,0,0,.4)}
.sl::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid var(--c)}
.sl:focus-visible{box-shadow:0 0 0 3px rgba(45,212,191,.4)}
.lwrap{border-radius:12px;margin-bottom:6px}.lwrap .lrow{margin-bottom:0}
.lwrap.on{background:rgba(251,191,36,.06)}
.lwrap.posw.on{background:rgba(45,212,191,.06)}.slrow .posstop{flex:none;width:30px;height:30px}.slrow .posstop ha-icon{--mdc-icon-size:18px;color:var(--tx)}.slrow .posstop.on ha-icon{color:#f43f5e}.slrow.posonly{justify-content:flex-end}
.swrow{display:flex;align-items:center;gap:10px;padding:2px 12px 10px}.swrow>ha-icon{--mdc-icon-size:16px;color:var(--mu);flex:none}
.sws{display:flex;flex-wrap:wrap;gap:7px}
.sw{position:relative;width:26px;height:26px;border-radius:50%;border:2px solid rgba(var(--ink),.18);background:var(--sw);cursor:pointer;padding:0;flex:none;transition:transform .15s}
@media (hover:hover){.sw:hover{transform:scale(1.1)}}.sw.swcur{border-color:#fff;box-shadow:0 0 0 2px var(--sw),0 0 10px var(--sw)}
.sw.cust{display:grid;place-items:center;background:conic-gradient(red,#ff0,lime,cyan,blue,#f0f,red)}
.sw.cust ha-icon{--mdc-icon-size:14px;color:#fff;filter:drop-shadow(0 0 2px #000)}
.sw.cust input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;border:0;padding:0}
.lwrap .picks.col,.lwrap>.pick{margin:0 10px 8px}
.echo{margin-bottom:6px;border-radius:12px;background:var(--panel2)}
/* AC extras */
.xsw{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.xs{display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;font-size:11.5px;color:var(--mu);background:rgba(var(--ink),.05);border:1px solid var(--line)}
.xs ha-icon{--mdc-icon-size:15px}.xs b{font-weight:600}
.xs.on{color:var(--hi);border-color:rgba(45,212,191,.5);background:rgba(45,212,191,.15)}.xs.on ha-icon{color:var(--teal)}
.rtemps{display:flex;gap:8px;overflow-x:auto;margin-bottom:14px;padding-bottom:4px;scrollbar-width:thin}
.rtemp{flex:none;display:flex;align-items:center;gap:7px;padding:9px 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);font-size:12px}
.rtemp ha-icon{--mdc-icon-size:16px;color:var(--c)}.rtemp b{color:var(--c);font-size:14px}.rtemp em{font-style:normal;color:var(--blue);font-size:11px}
.fc{display:flex;align-items:center;gap:10px;padding:10px 12px;margin-bottom:8px;border-radius:14px;cursor:pointer;background:linear-gradient(110deg,rgba(251,191,36,.14),transparent);border:1px solid rgba(251,191,36,.25)}
.fc>ha-icon{color:var(--amber)}.fc div{display:flex;flex-direction:column}.fc span{font-size:10.5px;color:var(--mu)}.fc b{font-size:13px}.fc em{font-style:normal;font-size:10.5px;color:var(--mu)}
.col{display:flex;flex-direction:column;gap:18px;min-width:0}
.card.flash{animation:cflash 1.5s ease-out}@keyframes cflash{0%,30%{box-shadow:0 0 0 2px var(--teal),0 0 28px -4px rgba(45,212,191,.6)}100%{box-shadow:0 0 0 0 transparent}}
.tv.pend b,.dac-l span.pend{color:var(--teal);animation:pendp 1s ease-in-out infinite}@keyframes pendp{50%{opacity:.55}}
.card{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:24px;padding:18px;backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);box-shadow:0 20px 50px -20px rgba(0,0,0,.6),inset 0 1px 0 rgba(var(--ink),.05);min-width:0}
/* your own cards (`cards`): Home Assistant's card sits in this card's box, its own background, border and shadow cleared, and
   Home Assistant's theme variables point at this card's, so it follows the theme and the light / dark look picked here */
.card.own{padding:0;font-family:inherit;--ha-card-background:transparent;--card-background-color:transparent;--ha-card-border-width:0;--ha-card-border-color:transparent;--ha-card-box-shadow:none;--ha-card-backdrop-filter:none;--ha-card-border-radius:22px;
  --primary-text-color:var(--tx);--secondary-text-color:var(--mu);--disabled-text-color:var(--mu);--text-primary-color:var(--hi);--divider-color:var(--line);--primary-background-color:transparent;--secondary-background-color:var(--panel2);--mdc-theme-surface:var(--sheet);--md-menu-container-color:var(--sheet);--md-sys-color-surface-container:var(--sheet);
  --primary-color:var(--teal);--accent-color:var(--teal);--mdc-theme-primary:var(--teal);--switch-checked-color:var(--teal);--state-icon-color:var(--mu);--paper-item-icon-color:var(--mu);
  --amber-color:var(--amber);--yellow-color:var(--amber);--red-color:var(--rose);--green-color:var(--green);--blue-color:var(--blue);--purple-color:var(--violet);--teal-color:var(--teal);--success-color:var(--green);--warning-color:var(--amber);--error-color:var(--rose);--info-color:var(--blue);
  --ha-card-header-color:var(--tx);--ha-card-header-font-size:15px;--ha-card-header-font-weight:600;
  --sh-heading-icon-color:var(--teal);--sh-heading-icon-background:rgba(45,212,191,.12);--sh-heading-icon-border:0;--sh-heading-icon-padding:7px;--sh-heading-icon-radius:12px;--sh-heading-icon-size:20px;
  --ha-font-family-body:inherit;--paper-font-body1_-_font-family:inherit;--paper-font-common-base_-_font-family:inherit;--mdc-typography-font-family:inherit}
:host([theme=terracotta]) .card.own{--ha-card-header-font-size:16px;--sh-heading-icon-background:color-mix(in srgb,var(--teal) 16%,transparent);--sh-heading-icon-border:1px solid color-mix(in srgb,var(--teal) 35%,transparent)}
:host([theme=carbon]) .card.own{--ha-card-header-font-size:16px;--sh-heading-icon-padding:8px;--sh-heading-icon-radius:10px;--sh-heading-icon-size:18px;--sh-heading-icon-color:color-mix(in srgb,var(--tx) 70%,var(--mu));--sh-heading-icon-background:var(--c-raise)}
:host([theme=winter]) .card.own{--ha-card-header-font-size:16px;--sh-heading-icon-padding:8px;--sh-heading-icon-background:color-mix(in srgb,var(--teal) 9%,rgba(var(--ink),.04));--sh-heading-icon-border:1px solid color-mix(in srgb,var(--teal) 26%,transparent)}
:host([theme=winter][wtone]) .card.own{--sh-heading-icon-background:rgba(255,255,255,.1);--sh-heading-icon-border:1px solid rgba(255,255,255,.3)}
:host([theme=frieren]) .card.own{--ha-card-header-font-family:var(--fz-serif);--ha-card-header-font-size:19px;--ha-card-header-font-weight:400;--ha-card-header-color:var(--fz-title);
  --sh-heading-icon-size:19px;--sh-heading-icon-box:45px;--sh-heading-icon-padding:0;--sh-heading-icon-radius:0;--sh-heading-icon-border:0;--sh-heading-icon-margin:-6px 0 -6px -4px;--sh-heading-icon-color:#7ff0d4;--sh-heading-icon-background:var(--fz-b-teal) center/contain no-repeat;--sh-heading-icon-filter:drop-shadow(0 2px 3px rgba(40,25,5,.25))}
.ownstack{display:flex;flex-direction:column;gap:18px}
.card.own:empty{display:none}.card.own.titled{padding:18px 18px 4px}.card.own.titled>.ch{margin-bottom:4px}.card.own>.empty{padding:18px}
.ch{display:flex;align-items:center;gap:10px;margin-bottom:14px}
.ch>ha-icon{--mdc-icon-size:20px;color:var(--teal);background:rgba(45,212,191,.12);padding:7px;border-radius:12px}
.ch h3{margin:0;font-size:15px;font-weight:600;flex:1;letter-spacing:.2px}
.pill{font-size:11px;font-weight:600;padding:4px 10px;border-radius:999px;color:var(--c,#cbd5e1);background:color-mix(in srgb,var(--c,#94a3b8) 16%,transparent);border:1px solid color-mix(in srgb,var(--c,#94a3b8) 35%,transparent);white-space:nowrap;max-width:60%;overflow:hidden;text-overflow:ellipsis}
.ibtn{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--panel2);border:1px solid var(--line);transition:.2s}
@media (hover:hover){.ibtn:hover{background:rgba(var(--ink),.1)}}.ibtn.on{background:rgba(45,212,191,.2);border-color:rgba(45,212,191,.5);color:var(--teal)}
.ibtn.big{width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#ec4899,#8b5cf6);border:0}

/* security */
.alarm{display:flex;align-items:center;gap:14px;padding:12px;border-radius:18px;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 18%,transparent),transparent);border:1px solid color-mix(in srgb,var(--c) 30%,transparent);margin-bottom:12px}
.shield{width:58px;height:58px;border-radius:18px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 22%,transparent);color:var(--c);cursor:pointer;flex:none;box-shadow:0 0 30px -6px var(--c)}
.shield ha-icon{--mdc-icon-size:32px}.blink{animation:blink .6s infinite}
@keyframes blink{50%{opacity:.3}}
.abtns{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;flex:1}
.abtn{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 0;border-radius:12px;background:var(--panel2);border:1px solid var(--line);font-size:10.5px;color:var(--mu);transition:.2s}
.abtn ha-icon{--mdc-icon-size:18px}@media (hover:hover){.abtn:hover{color:var(--tx)}}
.abtn.on{background:color-mix(in srgb,var(--c) 25%,transparent);color:var(--hi);border-color:var(--c)}
.locks{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;margin-bottom:12px}
.lock{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 4px;border-radius:16px;background:var(--panel2);border:1px solid var(--line);transition:.2s}
.lk-ic{position:relative;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;margin-bottom:4px}
.lk-b{position:absolute;right:-4px;bottom:-4px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:var(--panel2,#1e293b);border:1.5px solid currentColor;font-style:normal}.lk-b ha-icon{--mdc-icon-size:11px}
.lock b{font-size:12px;font-weight:600}.lock span{font-size:11px;color:var(--mu);text-transform:capitalize}
.lock.good .lk-ic{background:rgba(52,211,153,.15);color:var(--green)}
.lock.bad{border-color:rgba(251,113,133,.5);background:rgba(244,63,94,.1)}.lock.bad .lk-ic{background:rgba(244,63,94,.2);color:var(--rose);box-shadow:0 0 18px -4px var(--rose)}
.lock.warn .lk-ic{background:rgba(251,191,36,.18);color:var(--amber)}
.na{opacity:.45}
.confirm{outline:2px solid var(--amber);animation:blink .8s infinite}.tile.confirm{position:relative} /* anchor the tip to the tile, not the card */
.confirm::after{content:attr(data-tip);position:absolute;left:50%;top:-30px;transform:translateX(-50%);background:#fbbf24;color:#111;font-size:11px;font-weight:700;padding:4px 8px;border-radius:8px;white-space:nowrap;z-index:5}
.doors{display:flex;flex-wrap:wrap;gap:6px}
.door{display:flex;align-items:center;gap:5px;padding:6px 10px 6px 7px;padding-inline:7px 10px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);font-size:11.5px;color:var(--mu);cursor:pointer}
.door ha-icon{--mdc-icon-size:16px;color:var(--green)}
.door.open{color:var(--hi);background:rgba(244,63,94,.18);border-color:rgba(251,113,133,.5)}.door.open ha-icon{color:var(--rose)}
/* the list of openings (a sheet) */
.dlog{display:flex;align-items:center;gap:9px;padding:8px 2px;border-bottom:1px solid var(--line);font-size:13px}.dlog:last-child{border-bottom:0}
.dlog-ic{width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--green) 16%,transparent);color:var(--green)}.dlog-ic ha-icon{--mdc-icon-size:16px}
.dlog b{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dlog .dlog-n{--mdc-icon-size:14px;color:var(--amber);flex:none}
.dlog-t{margin-inline-start:auto;font-variant-numeric:tabular-nums;font-weight:600;white-space:nowrap}.dlog-d{min-width:78px;text-align:end;color:var(--mu);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.dlog.open .dlog-ic{background:color-mix(in srgb,var(--rose) 18%,transparent);color:var(--rose)}.dlog.open .dlog-d{color:var(--rose);font-weight:600}
/* Doors: one set of rows. Timeline: name, 24-hour bar, time. Show details (.det) opens a second line in each row,
   turns the rows into cards and shows the group titles, all with transitions on the same elements */
.dv{display:flex;flex-direction:column;--dease:cubic-bezier(.2,.8,.2,1);--ddur:.42s}
.dhead{margin:12px 0 8px}
.dmore{width:100%;margin-top:10px;padding:10px}.dmore:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.dmore ha-icon{transition:transform var(--ddur) var(--dease)}.dv.det .dmore ha-icon{transform:rotate(180deg)}
.dsum{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.dsum>*{font-size:11px;padding:3px 9px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);color:var(--mu)}.dsum b{color:var(--hi);font-weight:600}
.dsum button{font-family:inherit;line-height:inherit;cursor:pointer;transition:border-color .2s,background .2s}.dsum button:hover{border-color:var(--teal)}.dsum button:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.dsum .bad{color:var(--rose);border-color:rgba(251,113,133,.45);background:rgba(244,63,94,.12)}.dsum .bad b{color:var(--rose)}
.dsum .warn{color:var(--amber);border-color:rgba(251,191,36,.4)}.dsum .warn b{color:var(--amber)}
/* fill: each bar runs from its door's name to its time. aligned: every row shares the columns (one scale, hour labels) */
.dtls{display:flex;flex-direction:column}
.dv.aligned .dtls{display:grid;grid-template-columns:fit-content(42%) minmax(0,1fr) max-content;column-gap:10px}
.dtl{display:grid;grid-template-columns:minmax(0,max-content) minmax(48px,1fr) max-content;column-gap:10px;align-items:center;position:relative;cursor:pointer;
  margin-block:4px;padding:2px 0;border:1px solid transparent;border-radius:14px;
  transition:background-color var(--ddur) var(--dease),border-color var(--ddur) var(--dease),padding var(--ddur) var(--dease),margin var(--ddur) var(--dease)}
.dv.aligned .dtl,.dv.aligned .daxis,.dv.aligned .dgrp{grid-column:1/-1}
.dv.aligned .dtl,.dv.aligned .daxis{grid-template-columns:subgrid}
@supports not (grid-template-columns:subgrid){.dv.aligned .dtl,.dv.aligned .daxis{grid-template-columns:minmax(0,118px) minmax(0,1fr) 82px}}
.dv.det .dtl{padding:9px 11px;margin-block:3px;background:var(--panel2);border-color:var(--line)}
.dv.det .dtl.open{background:rgba(244,63,94,.1);border-color:rgba(251,113,133,.45)}
.dnm{display:flex;align-items:center;gap:6px;min-width:0;font-size:12px;color:var(--hi);transition:font-size var(--ddur) var(--dease)}
.dnm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dv.det .dnm{font-size:13px}
.dnm ha-icon{--mdc-icon-size:16px;color:var(--green);flex:none}.dtl.open .dnm ha-icon{color:var(--rose)}
.dbadge{font-style:normal;font-size:9.5px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;border-radius:6px;background:var(--rose);color:#fff;white-space:nowrap;flex:none;
  overflow:hidden;max-width:0;opacity:0;padding:1px 0;transition:max-width var(--ddur) var(--dease),opacity var(--ddur) var(--dease),padding var(--ddur) var(--dease)}
.dv.det .dbadge{max-width:64px;opacity:1;padding:1px 6px}
.dtl .dtrack{cursor:pointer}
.dtrack{position:relative;height:16px;border-radius:5px;background:var(--card-bg,var(--panel2));border:1px solid var(--line);overflow:hidden;box-sizing:border-box}
.dtrack i{position:absolute;top:2px;bottom:2px;min-width:3px;border-radius:2px;background:var(--teal);opacity:.85}
.dtrack i.now{background:var(--rose);opacity:1}
.dtrack i.hit{box-shadow:0 0 0 2px color-mix(in srgb,var(--teal) 45%,transparent);filter:brightness(1.25)}
.dago{font-size:11px;color:var(--mu);text-align:end;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dtl.open .dago{color:var(--rose);font-weight:600}
/* what opens: a second line in each row, and the group titles (0fr → 1fr) */
.dext,.dgrp{grid-column:1/-1;display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows var(--ddur) var(--dease),opacity .3s ease}
.dext>div,.dgrp>div{overflow:hidden;min-height:0}
.dext>div{display:flex;justify-content:space-between;gap:10px;font-size:11px;color:var(--mu);white-space:nowrap}
.dext>div>span:first-child{overflow:hidden;text-overflow:ellipsis}.dext>div>span:last-child{font-variant-numeric:tabular-nums}
.dgrp>div{font-size:10.5px;letter-spacing:1px;text-transform:uppercase;color:var(--mu)}
.dv.det .dext,.dv.det .dgrp{grid-template-rows:1fr;opacity:1;transition:grid-template-rows var(--ddur) var(--dease),opacity .3s ease .08s}
.dv.det .dext>div{padding-top:5px}.dv.det .dgrp>div{padding:8px 0 3px}.dv.det .dtls>.dgrp:first-child>div{padding-top:0}
.daxis{font-size:9.5px;color:var(--mu);margin-top:2px;display:grid;column-gap:10px}.daxis div{display:flex;justify-content:space-between}
.dv.fill .daxis{display:none}
@media (prefers-reduced-motion:reduce){.dv,.dv *{transition:none!important}}
.dtip{position:absolute;top:-30px;z-index:3;padding:4px 9px;border-radius:8px;background:rgba(15,23,42,.94);color:#fff;font-size:11px;font-weight:500;white-space:nowrap;pointer-events:none;font-variant-numeric:tabular-nums;box-shadow:0 4px 14px rgba(0,0,0,.25);animation:dtip .18s ease-out}
@keyframes dtip{from{opacity:0;transform:translateY(3px)}}
.dtip::after{content:'';position:absolute;left:var(--ax,50%);top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:rgba(15,23,42,.94)}
.dtrack.sel{border-color:var(--teal);box-shadow:0 0 0 2px color-mix(in srgb,var(--teal) 30%,transparent)}


/* climate */
.acs{display:flex;flex-direction:column;gap:8px}
.acs.full{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px;align-items:start}
.ac{border-radius:16px;background:var(--panel2);border:1px solid var(--line);transition:.25s;overflow:hidden}
.ac.on{border-color:color-mix(in srgb,var(--c) 45%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c) 16%,transparent),transparent 70%)}
.acrow{display:flex;align-items:center;gap:10px;padding:10px 10px 10px 10px;cursor:pointer}
.acic{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:rgba(var(--ink),.05);color:var(--c);flex:none}
.ac.on .acic{background:color-mix(in srgb,var(--c) 22%,transparent)}
.spin-fan_only ha-icon,.spin-cool ha-icon{animation:spin 4s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.acn{flex:1;min-width:0;display:flex;flex-direction:column}.acn b{font-size:13px;font-weight:600}.acn span{font-size:11px;color:var(--mu);text-transform:capitalize;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.act{display:flex;flex-direction:column;align-items:flex-end;line-height:1.15}.act b{font-size:16px;font-weight:700}.act span{font-size:11px;color:var(--mu);display:flex;align-items:center}.act span ha-icon{--mdc-icon-size:12px;color:var(--blue)}
.pow{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:rgba(var(--ink),.06);color:var(--mu);flex:none;transition:.2s}
.pow ha-icon{--mdc-icon-size:17px}.pow.on{background:var(--c,var(--teal));color:#0b1222;box-shadow:0 0 16px -2px var(--c,var(--teal))}
.acctl{padding:4px 12px 12px;display:flex;flex-direction:column;gap:10px;animation:fade .25s}
@keyframes fade{from{opacity:0;transform:translateY(-4px)}}
.tgt{display:flex;align-items:center;justify-content:center;gap:16px}.tv{display:flex;flex-direction:column;align-items:center;min-width:70px}.tv b{font-size:30px;font-weight:700;letter-spacing:-1px}.tv span{font-size:10px;color:var(--mu);text-transform:uppercase;letter-spacing:1px}
.tgt.sm{gap:6px}
.modes{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.mbtn{min-width:52px;padding:6px 6px 5px;border-radius:12px;display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--panel2);border:1px solid var(--line);color:var(--mu)}
.mbtn ha-icon{--mdc-icon-size:18px}.mbtn em{font-style:normal;font-size:9.5px;white-space:nowrap}
.mbtn.on{background:color-mix(in srgb,var(--c) 25%,transparent);border-color:var(--c);color:var(--c)}
.fans{display:flex;gap:5px;justify-content:center;flex-wrap:wrap}.fbtn{font-size:11px;padding:5px 10px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);color:var(--mu);text-transform:capitalize}.fbtn.on{color:var(--hi);border-color:var(--c);background:color-mix(in srgb,var(--c) 22%,transparent)}

/* weather sheet */
.wxnow{display:flex;align-items:center;gap:14px;padding:16px;border-radius:18px;border:1px solid var(--line);background:linear-gradient(135deg,rgba(251,191,36,.18),rgba(96,165,250,.08));cursor:pointer}
.wxnow.night{background:linear-gradient(135deg,rgba(99,102,241,.25),rgba(15,23,42,.2))}.wxnow.cloud{background:linear-gradient(135deg,rgba(148,163,184,.22),rgba(96,165,250,.08))}
.wxnow.rain{background:linear-gradient(135deg,rgba(59,130,246,.28),rgba(30,58,138,.15))}.wxnow.snow{background:linear-gradient(135deg,rgba(226,232,240,.22),rgba(147,197,253,.1))}
.wxnow .wxbig{--mdc-icon-size:54px;color:#fbbf24;filter:drop-shadow(0 0 14px rgba(251,191,36,.45))}
.wxnow.night .wxbig{color:#c7d2fe;filter:drop-shadow(0 0 12px rgba(165,180,252,.4))}.wxnow.cloud .wxbig,.wxnow.snow .wxbig{color:#e2e8f0;filter:none}.wxnow.rain .wxbig{color:#93c5fd;filter:none}
.wxt{flex:1;display:flex;flex-direction:column}.wxt b{font-size:34px;font-weight:700;line-height:1.05}.wxt span{font-size:13px;color:var(--mu)}
.wxhl{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}.wxhl span{display:flex;align-items:center;gap:2px}.wxhl ha-icon{--mdc-icon-size:15px;color:var(--mu)}
.wxstats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.wxs{position:relative;display:flex;flex-direction:column;gap:2px;padding:10px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);min-width:0}
.wxs ha-icon{--mdc-icon-size:17px;color:var(--teal)}.wxs span{font-size:10.5px;color:var(--mu);text-transform:uppercase;letter-spacing:.6px}
.wxs b{font-size:16px}.wxs b small{font-size:10px;color:var(--mu);margin-left:2px;font-weight:600}.wxs>small{font-size:10.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wxarrow{position:absolute;top:9px;right:9px;font-style:normal;display:flex}.wxarrow ha-icon{--mdc-icon-size:16px;color:#93c5fd}
.wxh{overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px;overscroll-behavior-x:contain}.wxh::-webkit-scrollbar{display:none}
.wxhin{position:relative;display:flex;padding-top:4px}
.wxcurve{position:absolute;left:0;top:68px;pointer-events:none}
.wxhc{flex:none;width:54px;display:flex;flex-direction:column;align-items:center;gap:4px}
.wxhc span{font-size:11px;color:var(--mu);white-space:nowrap}.wxhc ha-icon{--mdc-icon-size:22px;color:#e2e8f0}
.wxhc b{font-size:13px;margin-bottom:36px}.wxhc em{font-style:normal;font-size:10.5px;color:#60a5fa;min-height:14px}.wxhc em small{font-size:9px}
.wxdays{display:flex;flex-direction:column;gap:6px}
.wxd{display:grid;grid-template-columns:44px 24px 46px 34px 1fr 34px;align-items:center;gap:8px;padding:9px 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);font-size:13px}
.wxd>span{font-weight:600}.wxd>ha-icon{--mdc-icon-size:21px;color:#e2e8f0}
.wxd em{font-style:normal;font-size:11px;color:#60a5fa;display:flex;align-items:center;white-space:nowrap}.wxd em ha-icon{--mdc-icon-size:12px}.wxd em small{font-size:9px;margin-left:1px}
.wxd b{text-align:right}.wxd b.lo{color:var(--mu);font-weight:500}
.wxbar{position:relative;height:6px;border-radius:3px;background:rgba(var(--ink),.07)}.wxbar i{position:absolute;top:0;bottom:0;border-radius:3px}
.wxbar .wxnowdot{width:10px;height:10px;top:-2px;margin-left:-5px;border-radius:50%;background:#fff;border:2px solid #0f172a;box-shadow:0 0 6px rgba(var(--ink),.6)}
.wxwait{padding:20px;text-align:center;color:var(--mu);font-size:12px}
.wxfoot{margin-top:12px;font-size:10.5px;color:var(--mu);text-align:center;opacity:.7}

/* power sheet */
.pwbig{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.pwb{display:flex;flex-direction:column;gap:2px;padding:12px 10px;border-radius:16px;cursor:pointer;min-width:0;border:1px solid color-mix(in srgb,var(--c) 35%,transparent);background:linear-gradient(160deg,color-mix(in srgb,var(--c) 16%,transparent),transparent)}
.pwb ha-icon{--mdc-icon-size:20px;color:var(--c)}.pwb span{font-size:10.5px;color:var(--mu);text-transform:uppercase;letter-spacing:.6px;margin-top:4px}
.pwb b{font-size:20px;font-weight:700}.pwb b small{font-size:11px;color:var(--mu);margin-left:2px}.pwb small{font-size:10.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pwmix{display:flex;height:8px;border-radius:4px;overflow:hidden;margin-top:12px;background:rgba(var(--ink),.06)}.pwmix i{display:block;height:100%}
.pwmixl{display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--mu)}.pwmixl span{display:flex;align-items:center;gap:5px}.pwmixl i{width:8px;height:8px;border-radius:50%}
.spark.pwspark{margin:18px 0 10px}
.pwgo{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:14px;padding:11px;border-radius:14px;background:rgba(45,212,191,.12);border:1px solid rgba(45,212,191,.4);color:#99f6e4;font-size:13px;font-weight:600}
.pwgo ha-icon{--mdc-icon-size:17px}

/* media server card */
.jfs{display:flex;gap:12px;padding:10px;border-radius:16px;background:linear-gradient(120deg,rgba(167,139,250,.16),rgba(96,165,250,.08));border:1px solid var(--line);cursor:pointer;margin-bottom:8px}
.jfp{flex:none;width:58px;height:84px;border-radius:10px;overflow:hidden;background:rgba(var(--ink),.06);display:grid;place-items:center}.jfp img{width:100%;height:100%;object-fit:cover}.jfp ha-icon{--mdc-icon-size:26px;color:var(--mu)}
.jfi{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;justify-content:center}
.jfi b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.jfi span{font-size:12px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jfi em{font-style:normal;font-size:11px;color:#c4b5fd;display:flex;align-items:center;gap:3px}.jfi em ha-icon{--mdc-icon-size:13px}
.m2 .upbar{display:block;height:4px;margin-top:6px;border-radius:2px;background:rgba(var(--ink),.1);overflow:hidden}
.m2 .upbar>i{display:block;height:100%;border-radius:2px;background:linear-gradient(90deg,var(--teal),var(--blue));transition:width .6s}
.m2 .upbar.ind>i{animation:upind 1.4s ease-in-out infinite} /* no percentage: a moving bar */
@keyframes upind{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}
[dir=rtl] .m2 .upbar.ind>i{animation-direction:reverse}
.wrow .uppct{font-size:13px;font-weight:700;color:var(--teal)}
/* Online / Offline timeline (System tab): offline on the left, back online on the right, a line down the middle */
.tlsub{font-size:12px;color:var(--mu);margin:-4px 0 10px;display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.tlk{display:inline-flex;align-items:center;gap:4px}.tlk::before{content:'';width:8px;height:8px;border-radius:50%;background:currentColor}.tlk.off{color:#f87171}.tlk.on{color:#4ade80;margin-inline-start:6px}
.tlclr{color:var(--teal);font-weight:600;font-size:12px;padding:0}
.tlempty{display:flex;align-items:center;gap:8px;padding:14px 4px;color:var(--mu);font-size:13px}.tlempty.ok ha-icon{color:var(--green)}
.tlline{position:relative;display:flex;flex-direction:column;gap:6px;padding:2px 0}
.tlline.split::before{content:'';position:absolute;top:0;bottom:0;left:50%;width:2px;margin-left:-1px;background:rgba(var(--ink),.1)}
.tlline.list::before{content:'';position:absolute;top:0;bottom:0;left:13px;width:2px;background:rgba(var(--ink),.1)}[dir=rtl] .tlline.list::before{left:auto;right:13px}
.tlr{position:relative;display:grid;align-items:center;transition:opacity .25s,filter .25s}.tlline.split .tlr{grid-template-columns:1fr 30px 1fr}.tlline.list .tlr{grid-template-columns:28px 1fr;gap:6px}
.tlr.dim{opacity:.28;filter:blur(1.5px)}
.tld{position:relative;z-index:1;justify-self:center;display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;border:2px solid var(--sheet)}
.tld ha-icon{--mdc-icon-size:13px;color:#fff}.tlr.off .tld{background:#ef4444}.tlr.on .tld{background:#22c55e}
.tlc{display:flex;flex-direction:column;gap:1px;min-width:0;padding:7px 10px;border-radius:12px;text-align:start;cursor:pointer;color:var(--tx);font:inherit}
.tlc em{font-style:normal;font-size:11px;font-weight:700;color:var(--mu);font-variant-numeric:tabular-nums}.tlc b{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tlc>*{max-width:100%}.tlc small{font-size:11px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tlc.off{background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.45)}.tlc.on{background:rgba(34,197,94,.09);border:1px solid rgba(34,197,94,.42)}
.tlline.split .tlc.off{text-align:end;align-items:flex-end}
.tlc.open{box-shadow:0 0 0 1px rgba(239,68,68,.5),0 0 14px -4px rgba(239,68,68,.7)}.tlc.open small{color:#fca5a5}
.tlday{position:relative;z-index:1;display:flex;justify-content:center;margin:6px 0 2px}.tlday span{font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--mu);padding:2px 10px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);backdrop-filter:blur(6px)}
.tlline.list .tlday{justify-content:flex-start}
:host([look=light]) .tlc.open small{color:#b91c1c}
.tlq{display:inline-flex;align-items:center;gap:3px}.tlq ha-icon{--mdc-icon-size:13px}
.seg.ehseg.tlseg{margin:0 0 10px;grid-template-columns:1fr 1fr}
.tlrkh{display:flex;align-items:center;gap:6px;margin-top:14px}.tlrkh ha-icon{--mdc-icon-size:15px}.tlrkh span{margin-inline-start:auto;font-weight:500;text-transform:none;letter-spacing:0}
.tlrks{display:flex;flex-direction:column;gap:6px}.tlrks+.almore,.tlline+.almore,.yt+.almore{margin-top:8px}
.tlrk{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);text-align:start;color:var(--tx);font:inherit;cursor:pointer;transition:opacity .25s,filter .25s}
.tlrk.on{border-color:rgba(45,212,191,.55)}.tlrk.dim{opacity:.35}
.tlrk>em{flex:none;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:11px;font-weight:700;background:rgba(var(--ink),.08)}
.tlrk:nth-child(1)>em{background:rgba(248,113,113,.25);color:#fecaca}
.tlrk>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.tlrk b{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tlrk small{font-size:11px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tlps{position:relative;display:block;height:6px;border-radius:3px;margin-top:4px;overflow:hidden;background:rgba(34,197,94,.35)}.tlps>i{position:absolute;top:0;bottom:0;min-width:2px;background:#ef4444}
.tlps.big{height:12px;border-radius:6px;margin:0}.tlfs{margin:-2px 0 12px}.tlax{display:flex;justify-content:space-between;margin-top:3px;font-size:10.5px;color:var(--mu);font-variant-numeric:tabular-nums}
.tlr.new{animation:tlin .8s ease-out}@keyframes tlin{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.tlr.new{animation:none}}
@container app (max-width:520px){.tlline.split.auto::before{left:13px;margin-left:0}[dir=rtl] .tlline.split.auto::before{left:auto;right:13px}.tlline.split.auto .tlr{grid-template-columns:28px 1fr;gap:6px}.tlline.split.auto .tlr>span{display:none}.tlline.split.auto .tld{grid-column:1;grid-row:1}.tlline.split.auto .tlc{grid-column:2;grid-row:1}.tlline.split.auto .tlc.off{text-align:start;align-items:flex-start}.tlline.split.auto .tlday{justify-content:flex-start}}
.tlrk>span{flex:none;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
:host([look=light]) .tlrk:nth-child(1)>em{color:#b91c1c}
/* the update popup (Needs Attention → an update): versions, Update button / progress, changelog */
.upv{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line)}.upv>div{flex:1;display:flex;flex-direction:column;min-width:0}
.upv span{font-size:11px;color:var(--mu)}.upv b{font-size:14px;overflow-wrap:anywhere}.upv>div:last-child b{color:var(--teal)}.upv>ha-icon{--mdc-icon-size:18px;color:var(--mu)}[dir=rtl] .upv>ha-icon{transform:scaleX(-1)}
.upgo{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin:12px 0 4px;padding:11px;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;color:#99f6e4;background:rgba(45,212,191,.16);border:1px solid rgba(45,212,191,.5)}
.upprog{margin:12px 0 4px;padding:10px 12px;border-radius:12px;background:rgba(45,212,191,.08);border:1px solid rgba(45,212,191,.35)}
.upprog-t{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600}.upprog-t span{flex:1}.upprog-t b{color:var(--teal);font-size:14px}.upprog-t ha-icon{--mdc-icon-size:18px;color:var(--teal)}
.upprog .upbar{display:block;height:8px;margin-top:8px;border-radius:4px;background:rgba(var(--ink),.1);overflow:hidden}
.upprog .upbar>i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,var(--teal),var(--blue));transition:width .6s}
.upprog .upbar.ind>i{animation:upind 1.4s ease-in-out infinite}[dir=rtl] .upprog .upbar.ind>i{animation-direction:reverse}
.upprog.ok{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--green);background:rgba(52,211,153,.1);border-color:rgba(52,211,153,.4)}
.upnotes{font-size:12.5px;line-height:1.5;color:var(--tx);overflow-wrap:anywhere}.upnotes h4{margin:10px 0 4px;font-size:13px}.upnotes p{margin:4px 0}.upnotes ul{margin:4px 0;padding-inline-start:18px}
.upnotes code{font-size:11.5px;padding:1px 4px;border-radius:4px;background:rgba(var(--ink),.08)}.upnotes a,.uplink{color:var(--teal)}
.upnotes.ld,.upnotes.none{display:flex;align-items:center;gap:6px;color:var(--mu)}
.upmsg{display:flex;align-items:flex-start;gap:8px;margin-top:10px;padding:8px 10px;border-radius:10px;font-size:12.5px;line-height:1.45;color:var(--tx);background:rgba(var(--ink),.05)}.upmsg ha-icon{--mdc-icon-size:18px;flex:none;color:var(--mu)}
.upmsg.warn{background:rgba(245,166,35,.12)}.upmsg.warn ha-icon{color:#f5a623}.upmsg.err{background:rgba(239,83,80,.12)}.upmsg.err ha-icon{color:#ef5350}
.uplink{display:inline-flex;align-items:center;gap:5px;margin-top:10px;font-size:12.5px;font-weight:600;text-decoration:none}.uplink ha-icon{--mdc-icon-size:15px}
.jfbar{height:4px;border-radius:2px;background:rgba(var(--ink),.08);overflow:hidden;margin-top:4px}.jfbar i{display:block;height:100%;border-radius:2px;background:linear-gradient(90deg,#a78bfa,#60a5fa)}
.mempty{display:flex;align-items:center;gap:8px;padding:12px;border-radius:14px;background:var(--panel2);border:1px dashed var(--line);font-size:12px;color:var(--mu)}.mempty ha-icon{--mdc-icon-size:18px}
.mdl{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.mdl>*{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);cursor:pointer;text-align:center;color:var(--tx);font:inherit;min-width:0}
.mdl ha-icon{--mdc-icon-size:18px;color:var(--mu)}.mdl b{font-size:14px;white-space:nowrap}.mdl b small{font-size:9.5px;color:var(--mu);margin-left:2px;font-weight:600}.mdl span{font-size:10px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.mdl .act ha-icon{color:#60a5fa}.mdl .act.up ha-icon{color:#34d399}.mdl button.on{border-color:rgba(251,191,36,.45);background:rgba(251,191,36,.1)}.mdl button.on ha-icon{color:#fbbf24}
.mq{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.mqr{display:grid;grid-template-columns:18px 1fr auto;align-items:center;gap:4px 8px;padding:8px 10px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);font-size:12px;cursor:pointer}
.mqr ha-icon{--mdc-icon-size:16px;color:#60a5fa}.mqr span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mqr b{font-size:12px;color:#93c5fd}.mqr .jfbar{grid-column:1/-1;margin-top:0}
/* a queue row's state under its name (Downloading, Waiting to import, Importing…), in the state's color */
.mqr span small{display:block;margin-top:2px;font-size:11px;font-weight:600;color:var(--c,#60a5fa)}
.mup{display:grid;grid-template-columns:74px 34px 1fr;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);margin-bottom:6px;cursor:pointer}
.mud{display:flex;flex-direction:column}.mud b{font-size:12px}.mud span{font-size:10.5px;color:var(--mu)}
.mup>ha-icon{--mdc-icon-size:18px;color:#60a5fa}.mup.mmv>ha-icon{color:#f472b6}
.mut{min-width:0;display:flex;flex-direction:column}.mut b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mut span{font-size:11px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mlib{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}
.mlib div{display:flex;flex-direction:column;align-items:center;padding:8px 4px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);cursor:pointer}
.mlib ha-icon{--mdc-icon-size:17px;color:var(--mu)}.mlib b{font-size:15px}.mlib b small{font-size:11px;font-weight:600;color:var(--mu);margin-left:1px}.mlib span{font-size:10px;color:var(--mu)}.mlib .warn ha-icon,.mlib .warn b{color:#fbbf24}
.mdks{display:flex;flex-direction:column;gap:2px}
.mdk{display:grid;grid-template-columns:18px 70px 1fr auto;align-items:center;gap:8px;font-size:12px;padding:4px 2px;cursor:pointer}
.mdk ha-icon{--mdc-icon-size:16px;color:var(--mu)}.mdk span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mdk b{font-size:11.5px;color:var(--mu);font-weight:600}
.msvs{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.msv{display:flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid var(--line);background:var(--panel2);color:var(--mu)}
.msv ha-icon{--mdc-icon-size:14px}.msv::before{content:'';width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 6px #34d399}
.msv.bad{color:var(--rose);border-color:rgba(251,113,133,.45)}.msv.bad::before{background:#f43f5e;box-shadow:0 0 6px #f43f5e}

/* jellyfin library browser */
.mlib div.go{position:relative}.mlib div.go span{color:#c4b5fd}
.jfwait{margin:0 0 12px;padding:12px;border-radius:14px;background:rgba(45,212,191,.08);border:1px solid rgba(45,212,191,.35);font-size:13px}.jfwm{display:flex;gap:10px;align-items:flex-start}.jfwm span{flex:1;line-height:1.4}.jfwm ha-icon{--mdc-icon-size:18px;color:var(--teal)}.jfwait .spin{animation:spin 1s linear infinite}.jfwb{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.jfwb .pill{display:inline-flex;align-items:center;justify-content:center;gap:6px;max-width:none;font-size:13px;line-height:1;padding:9px 16px;cursor:pointer}.jfwb .pill ha-icon{--mdc-icon-size:18px;display:flex}.jfwb .pill.on{background:var(--teal);color:#04342c;border-color:var(--teal)}.jfwh{margin-top:8px;font-size:11px;color:var(--mu)}
.jfgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.jfpo{position:relative;display:flex;flex-direction:column;gap:5px;padding:0;background:none;border:0;color:var(--tx);font:inherit;text-align:start;cursor:pointer;min-width:0}
.jfpo span{font-size:11.5px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.jfimg{position:relative;width:100%;aspect-ratio:2/3;border-radius:12px;overflow:hidden;background:var(--panel2);border:1px solid var(--line);display:grid;place-items:center}
.jfimg ha-icon{--mdc-icon-size:26px;color:var(--mu)}.jfimg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.jfplayi{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(15,23,42,.75);font-style:normal}.jfplayi ha-icon{--mdc-icon-size:16px;color:#fff}
.jfpo:active .jfimg{transform:scale(.97)}
.jfback{display:inline-flex;align-items:center;gap:2px;margin:-4px 0 10px;padding:5px 10px 5px 4px;padding-inline:4px 10px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);color:var(--mu);font:inherit;font-size:12px;cursor:pointer}.jfback ha-icon{--mdc-icon-size:18px}
.jfshowh{display:flex;gap:12px;align-items:center;margin-bottom:10px}.jfshowh .jfimg{width:74px;flex:none}
.jfshowh>div:last-child{display:flex;flex-direction:column;gap:3px;min-width:0}.jfshowh b{font-size:15px}.jfshowh span{font-size:12px;color:var(--mu)}.jfshowh em{font-style:normal;font-size:11px;color:#c4b5fd}
.jfseas{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -16px 10px;padding:0 16px}.jfseas::-webkit-scrollbar{display:none}
.jfseas button{flex:none;padding:6px 12px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);color:var(--mu);font:inherit;font-size:12px;cursor:pointer}.jfseas button.on{color:var(--hi);border-color:rgba(167,139,250,.6);background:rgba(167,139,250,.18)}
.jfep{display:flex;align-items:center;gap:10px;width:100%;padding:6px;margin-bottom:6px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);color:var(--tx);font:inherit;text-align:start;cursor:pointer}
.jfep .jfimg{width:96px;flex:none;aspect-ratio:16/9;border-radius:8px}.jfep>div:not(.jfimg){flex:1;min-width:0}.jfep b{font-size:12.5px;font-weight:500;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.jfep .jfepp{--mdc-icon-size:18px;color:#a78bfa;flex:none;margin-right:4px}

/* coming up posters + details */
.mupth{width:34px;height:50px;border-radius:6px;overflow:hidden;background:var(--panel2)}.mupth img{width:100%;height:100%;object-fit:cover;display:block}
.mup>ha-icon{justify-self:center}
.sh-h.mup-h{margin-bottom:0;position:relative;z-index:2}
.muph{position:relative;display:flex;gap:14px;align-items:flex-end;margin:-6px -16px 0;padding:0 16px 12px;min-height:150px}
.mupbg{position:absolute;inset:-46px 0 0;background-size:cover;background-position:center 25%;opacity:.35;-webkit-mask-image:linear-gradient(#000 40%,transparent);mask-image:linear-gradient(#000 40%,transparent);pointer-events:none}
.muppo{position:relative;width:110px;flex:none;box-shadow:0 12px 30px -10px rgba(0,0,0,.8)}
.mupt{position:relative;display:flex;flex-direction:column;gap:4px;min-width:0}.mupt b{font-size:18px;line-height:1.2}.mupt span{font-size:13px;color:#e2e8f0}
.mupt em{font-style:normal;font-size:12px;color:var(--mu);display:flex;align-items:center;gap:5px}.mupt em ha-icon{--mdc-icon-size:15px}
.mupchips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.mupchips span{font-size:11px;padding:4px 9px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);color:#cbd5e1}
.mupov{font-size:13px;line-height:1.5;color:#cbd5e1;margin:0 0 4px}.mupov.mu{color:var(--mu)}

/* energy history grid balance */
.ehbal{margin:2px 0 22px;padding:10px 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);cursor:pointer}
.ehbal.exp{border-color:rgba(52,211,153,.4);background:linear-gradient(120deg,rgba(52,211,153,.12),transparent)}.ehbal.imp{border-color:rgba(96,165,250,.4);background:linear-gradient(120deg,rgba(96,165,250,.12),transparent)}
.ehbal-t{display:flex;align-items:center;gap:8px}.ehbal-t ha-icon{--mdc-icon-size:20px}.ehbal.exp .ehbal-t ha-icon,.ehbal.exp .ehbal-t b{color:var(--green)}.ehbal.imp .ehbal-t ha-icon,.ehbal.imp .ehbal-t b{color:#60a5fa}
.ehbal-t span{flex:1;font-size:13px;font-weight:600}.ehbal-t b{font-size:18px}.ehbal-t b small{font-size:11px;margin-left:3px;color:var(--mu);font-weight:600}
.ehbal-bar{display:flex;height:8px;border-radius:4px;overflow:hidden;margin:8px 0 6px;background:rgba(var(--ink),.06);gap:2px}.ehbal-bar i{display:block;height:100%}.ehbal-bar .in{background:#60a5fa}.ehbal-bar .out{background:#34d399}

/* swap sheet */
.swnode{margin:-4px 0 6px}.swnode .bar,.swn .bar{height:6px;border-radius:3px;background:rgba(var(--ink),.07);overflow:hidden}.swnode .bar i,.swn .bar i{display:block;height:100%;border-radius:3px}
.swr{display:grid;grid-template-columns:16px 18px 1fr auto auto;align-items:center;gap:8px;padding:9px 10px;margin-bottom:6px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);cursor:pointer}
.swr>em{font-style:normal;font-size:11px;color:var(--mu);text-align:center}.swr>ha-icon{--mdc-icon-size:17px;color:#f472b6}
.swn{min-width:0;display:flex;flex-direction:column;gap:3px}.swn b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.swn span{font-size:10.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.swr strong{font-size:13px;white-space:nowrap}.swr strong small{font-size:9.5px;color:var(--mu);margin-left:2px}
.swr .rbtn{position:relative}.swnr{width:0}
.rbtn.busy{opacity:.7;background:rgba(148,163,184,.12)!important;border-color:var(--line)!important;color:var(--mu)!important}.rbtn.busy ha-icon{color:var(--mu)!important}
.rbtn.busy .spin{animation:spin 1s linear infinite}
.swnote{display:flex;gap:8px;align-items:flex-start;margin-top:10px;padding:10px;border-radius:12px;border:1px dashed var(--line);font-size:11.5px;color:var(--mu);line-height:1.4}.swnote ha-icon{--mdc-icon-size:16px;flex:none}

/* wanted sheet */
.wtg{margin-bottom:14px}
.wth{position:relative;display:flex;gap:12px;align-items:flex-end;margin:0 -16px 8px;padding:10px 16px 6px;min-height:118px;overflow:hidden}
.wth .mupbg{inset:0}.wth .muppo{width:74px}
.wte{padding:9px 11px;margin-bottom:6px;border-radius:12px;background:var(--panel2);border:1px solid var(--line)}
.wtei{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;align-items:baseline}.wtei b{font-size:12px;color:#fbbf24}.wtei span{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wtei em{grid-column:1/-1;font-style:normal;font-size:11px;color:var(--mu)}
.wte p{margin:6px 0 0;font-size:12px;line-height:1.45;color:#cbd5e1}
.wmv .wte{margin-top:-2px}
.mtabs button{display:inline-flex;align-items:center;gap:6px}.mtabs ha-icon{--mdc-icon-size:15px}.mtabs b{font-weight:600;font-variant-numeric:tabular-nums;opacity:.75}
.mqi{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;align-items:center;padding:8px 10px;margin-bottom:6px;border-radius:12px;background:var(--panel2);border:1px solid var(--line)}
.mqi .muppo{width:44px;box-shadow:none}.mqi>div:last-child{min-width:0;display:flex;flex-direction:column}
.mqi b{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mqi span{font-size:11.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mqi .jfbar{margin-top:7px}.mqi em{font-style:normal;font-size:11px;color:var(--mu);margin-top:5px;font-variant-numeric:tabular-nums}
.mqi.warn{border-color:rgba(251,191,36,.45)}.mqi.warn em{color:#fbbf24}
/* the Torrents sheet (tap Active torrents): a state icon, the name on up to two lines, the state, progress and details */
.qti{grid-template-columns:36px minmax(0,1fr)}.qti .muppo{width:36px}.qti .jfimg{aspect-ratio:1;border-radius:10px;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent);border-color:color-mix(in srgb,var(--c) 40%,transparent)}
.qti .jfimg ha-icon{--mdc-icon-size:20px}
.qti b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere;line-height:1.3}
.qti .qts{align-self:flex-start;margin-top:4px;padding:1px 8px;border-radius:999px;font-size:10.5px;font-weight:700;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent)}
.qti em{white-space:normal}
.mqr b ha-icon{--mdc-icon-size:16px;color:var(--mu)}

/* energy history loading state */
.ehwrap{position:relative}
.ehwrap.ehbusy>*:not(.ehspin){opacity:.35;pointer-events:none;transition:opacity .2s}
.ehspin{position:absolute;left:50%;top:150px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(15,23,42,.92);border:1px solid var(--line);font-size:12px;color:#e2e8f0;box-shadow:0 10px 30px -10px rgba(0,0,0,.8);white-space:nowrap;z-index:2}
.ehspin ha-icon{--mdc-icon-size:18px;color:var(--teal)}.ehspin .spin{animation:spin 1s linear infinite}
.skl{display:block;height:11px;border-radius:6px;background:linear-gradient(90deg,rgba(var(--ink),.05),rgba(var(--ink),.12),rgba(var(--ink),.05));background-size:200% 100%;animation:skl 1.3s ease-in-out infinite}
.kpis .skl+.skl{margin-top:6px}
@keyframes skl{0%{background-position:100% 0}100%{background-position:-100% 0}}
.ehbal.skel{cursor:default}
.ehchart.skel{display:flex;align-items:flex-end;gap:6px;height:150px;padding-left:30px;margin-bottom:22px}.ehchart.skel i{flex:1;border-radius:3px 3px 0 0;background:rgba(var(--ink),.08);animation:skl 1.3s ease-in-out infinite;background-image:linear-gradient(90deg,rgba(var(--ink),.05),rgba(var(--ink),.12),rgba(var(--ink),.05));background-size:200% 100%}
.cons .crow .skl{width:100%}.crow.skrow{min-height:44px;cursor:default}

/* loading placeholders */
.spk-load{position:relative}.spk-load .ehspin{top:46px}
.spk.skelchart{display:flex;align-items:flex-end;gap:3px;cursor:default}.spk.skelchart i{flex:1;border-radius:2px 2px 0 0;background:linear-gradient(90deg,rgba(var(--ink),.05),rgba(var(--ink),.12),rgba(var(--ink),.05));background-size:200% 100%;animation:skl 1.3s ease-in-out infinite}
.mupskel{position:relative}.mupskel .ehspin{top:120px}.mupskel .mup{cursor:default}.mupth.skl{display:block;width:34px;height:50px;border-radius:6px}
.wxskh{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;text-align:center}.wxskh>div{display:flex;flex-direction:column;align-items:center}
.jfimg.skl{border:0;height:auto}.muppo.skl{height:auto;aspect-ratio:2/3}.wth .mupt{flex:1}

/* energy history: back to the current period */
.ehnow{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;background:rgba(45,212,191,.14);border:1px solid rgba(45,212,191,.45);color:#99f6e4;font:inherit;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap}
.ehnow ha-icon{--mdc-icon-size:13px}

/* tiles */
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tiles.two{grid-template-columns:1fr 1fr}
.tile{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:11px;border-radius:16px;background:var(--panel2);border:1px solid var(--line);font-size:12px;font-weight:500;color:var(--mu);transition:.2s;text-align:start;min-width:0}
.tile span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.tile ha-icon{--mdc-icon-size:20px}
@media (hover:hover){.tile:hover{background:rgba(var(--ink),.08)}}
.tile.on{color:var(--hi);background:linear-gradient(135deg,rgba(45,212,191,.28),rgba(96,165,250,.14));border-color:rgba(45,212,191,.45)}.tile.on ha-icon{color:var(--teal)}
.tile.on.red{background:linear-gradient(135deg,rgba(244,63,94,.3),rgba(244,63,94,.1));border-color:rgba(251,113,133,.5)}.tile.on.red ha-icon{color:var(--rose)}
.tile.on.tint{background:linear-gradient(135deg,color-mix(in srgb,var(--lc) 34%,transparent),color-mix(in srgb,var(--lc) 12%,transparent));border-color:color-mix(in srgb,var(--lc) 60%,transparent)}.tile.on.tint ha-icon{color:color-mix(in srgb,var(--lc) 80%,#fff)}:host([look=light]) .tile.on.tint{border-color:color-mix(in srgb,var(--lc) 75%,#000)}:host([look=light]) .tile.on.tint ha-icon{color:color-mix(in srgb,var(--lc) 75%,#000)}
.tile em.sub{font-style:normal;font-size:10.5px;color:var(--mu)}.ptime{font-variant-numeric:tabular-nums}
.tile.wide{flex-direction:row;align-items:center;flex-wrap:wrap}.tile.wide span{flex:1}.tile.wide em.sub{width:100%;padding-left:28px;margin-top:-4px}

/* stage */
.stage{display:flex;flex-direction:column;padding:14px}
/* the 3D card: no frosted glass (backdrop blur) in the classic look. The 3D view inside it is opaque and the page behind
   its frame is a smooth gradient, so the blur changed no pixel, yet the browser blurred the whole card again for every
   frame the 3D view drew (most of the page's graphics work while anything in the house moved). Kept where it shows:
   Winter's snowy page, and the Christmas snow behind the cards */
:host(:not([theme]):not([xmas])) .stage{backdrop-filter:none;-webkit-backdrop-filter:none}
.stage-top{display:flex;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap}
/* the card editor's preview on Tabs & panels: the 3D view folded away (card.js _syncHold) */
.foldnote{display:none}
:host([fold3d]) .foldnote{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px dashed var(--line);border-radius:12px;font-size:12px;color:var(--mu)}
:host([fold3d]) .foldnote svg,:host([fold3d]) .foldnote ha-icon{width:18px;height:18px;flex:none}
:host([fold3d]) .stage .viewport,:host([fold3d]) .stage .tools,:host([fold3d]) .stage #modeSeg{display:none!important}
.title{display:flex;align-items:center;gap:10px;flex:1;min-width:160px}
.title>ha-icon{--mdc-icon-size:24px;color:#fff;background:linear-gradient(135deg,#6366f1,#14b8a6);padding:8px;border-radius:14px;box-shadow:0 8px 24px -6px #6366f1}
.title div{display:flex;flex-direction:column}.title b{font-size:17px}.title span{font-size:12px;color:var(--mu)}
.seg{display:flex;padding:4px;border-radius:14px;background:rgba(0,0,0,.25);border:1px solid var(--line)}
.seg button{display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:10px;font-size:12.5px;color:var(--mu);transition:.2s}
.seg button ha-icon{--mdc-icon-size:17px}
.seg button.on{background:rgba(var(--ink),.1);color:var(--hi);box-shadow:0 2px 10px rgba(0,0,0,.3)}
.tools{display:flex;gap:6px}
.viewport{--day:.6;position:relative;flex:none;width:100%;height:clamp(440px,calc(100vh - 280px),900px);border-radius:18px;overflow:hidden;
  background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,#1e3a8a calc(var(--day)*100%),#0b1020) 0%,#070b16 70%);border:1px solid var(--line)}
.viewport canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none}
.labels{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.lbl{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:6px;padding:5px 9px;border-radius:12px;background:rgba(var(--s1),.86);border:1px solid rgba(var(--ink),.12);font-size:11.5px;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.4);transition:border-color .3s,background .3s,opacity .3s;will-change:transform}
.lbl::after{content:'';position:absolute;left:50%;bottom:-5px;width:8px;height:8px;background:inherit;border-right:1px solid rgba(var(--ink),.12);border-bottom:1px solid rgba(var(--ink),.12);transform:translateX(-50%) rotate(45deg)}
.lbl b{font-weight:600}.lbl .t{font-weight:700}.lbl .h{color:var(--blue);font-size:10.5px}
.lbl .ics{display:flex;gap:2px}.lbl ha-icon{--mdc-icon-size:14px;color:var(--amber)}.lbl ha-icon.ac{color:var(--blue)}.lbl ha-icon.mo{color:var(--teal)}.lbl ha-icon.lplug{color:var(--blue)}
.lbl ha-icon.lit{color:color-mix(in srgb,var(--lc) 80%,#fff)}
.lbl.lit{border-color:rgba(251,191,36,.55);box-shadow:0 0 22px -6px rgba(251,191,36,.7)}
.lbl.mo{border-color:rgba(45,212,191,.6)}
.lbl.sel{background:rgba(45,212,191,.25);border-color:var(--teal)}
.lbl.alarm,.lbl.alarm.nodata{z-index:3;opacity:1;font-size:12px;background:#9f1239;border-color:#fb7185;color:#fff;box-shadow:0 0 22px -4px #fb7185}.lbl.alarm>ha-icon{color:#fff}
.lbl:not(.dim){z-index:1}.lbl.dim{opacity:.18}.lbl.dim:hover{opacity:1;z-index:2}
.lbl.nodata{opacity:.75;font-size:10.5px}
.legend{position:absolute;left:12px;bottom:12px;display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;background:rgba(var(--s1),.65);font-size:11px;color:var(--mu);pointer-events:none}
.lg-bar{width:120px;height:6px;border-radius:3px;background:linear-gradient(90deg,#3b82f6,#22d3ee,#34d399,#fbbf24,#f43f5e)}
.legend:has(.lg-bar){flex-direction:column;align-items:stretch;gap:3px}.lg-lbl{display:flex;justify-content:space-between;font-size:10px}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;flex:none}
.dot.amber{background:var(--amber);box-shadow:0 0 8px var(--amber)}.dot.gray{background:#475569}.dot.teal{background:var(--teal)}.dot.green{background:var(--green);box-shadow:0 0 6px var(--green)}.dot.red{background:var(--rose)}
.pulse{animation:pulse 1.4s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(45,212,191,.7)}100%{box-shadow:0 0 0 10px rgba(45,212,191,0)}}
.loading.noroom{padding:24px;text-align:center;gap:8px}.loading.noroom ha-icon{--mdc-icon-size:40px;color:var(--teal)}.loading.noroom b{color:var(--tx);font-size:16px}.loading.noroom span{max-width:420px;line-height:1.5}
.loading{position:absolute;inset:0;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;color:var(--mu);font-size:13px;transition:opacity .6s}
.loading.gone,.hint.gone{opacity:0;pointer-events:none}.loading.gone .spinner{animation:none} /* faded out: it stops (spinning on unseen, it kept the page redrawing) */
.spinner{width:34px;height:34px;border-radius:50%;border:3px solid rgba(var(--ink),.1);border-top-color:var(--teal);animation:spin 1s linear infinite}
.drawer{position:absolute;top:12px;right:12px;bottom:12px;width:290px;max-width:calc(100% - 24px);padding:16px;border-radius:18px;background:rgba(var(--s2),.82);border:1px solid rgba(var(--ink),.12);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);transform:translateX(calc(100% + 20px));transition:transform .35s cubic-bezier(.2,.8,.2,1);overflow:auto;box-shadow:-20px 0 50px -20px rgba(0,0,0,.6)}
.drawer{z-index:5} /* the open room panel stays above the 3D view's room labels (theirs is 1), on every screen size */
@media (pointer:fine){.drawer{width:clamp(290px,40%,350px)}} /* PCs: a wider room panel (its rows' names fit), never narrower than before */
.drawer.open{transform:none}
.dh{display:flex;align-items:center;gap:10px;margin:-16px -16px 14px;padding:20px 16px 10px;position:sticky;top:-16px;z-index:3;background:rgba(var(--s2),.9);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-radius:18px 18px 0 0;touch-action:none;cursor:grab}
.dh::before{content:'';position:absolute;top:7px;left:50%;width:38px;height:4px;border-radius:2px;background:rgba(var(--ink),.28);transform:translateX(-50%)}
.drawer{overscroll-behavior:contain}
@media (pointer:coarse){.dh>[data-act=close]{display:none}}.dh>ha-icon{color:var(--teal)}.dh h3{flex:1;margin:0;font-size:16px}
.dstats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.dstats div{padding:12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);cursor:pointer;display:flex;flex-direction:column}
.dstats .rgl{width:100%;height:30px;margin-top:8px}.dstats em{font-style:normal;font-size:10.5px;color:var(--mu);margin-top:4px}
.rgl{display:block;flex:none;overflow:visible}.rgl .l{fill:none;stroke:var(--g);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}.rgl .a{fill:var(--g);opacity:.13;stroke:none}
.rtemp .rgl{width:46px;height:20px}
.dstats b{font-size:26px;font-weight:700;letter-spacing:-1px}.dstats span{font-size:11px;color:var(--mu)}
.dac{border-radius:14px;background:var(--panel2);border:1px solid var(--line);margin-bottom:12px;overflow:hidden;transition:border-color .25s}
.dac.on{border-color:color-mix(in srgb,var(--c) 50%,transparent);background:color-mix(in srgb,var(--c) 12%,transparent)}
.dac-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;cursor:pointer}
.dac-l{display:flex;align-items:center;gap:8px;font-size:12px;min-width:0}.dac-l span{color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dac .tgt.sm{gap:6px}.dac .ibtn{width:30px;height:30px}.dac .pow{width:30px;height:30px}
.dac-chev{--mdc-icon-size:18px;color:var(--mu);margin-left:2px}
.dac.open .acctl{padding-top:2px;border-top:1px solid var(--line)}
.blbl{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:4px;padding:3px 8px 3px 6px;padding-inline:6px 8px;border-radius:999px;font-size:11px;font-weight:600;white-space:nowrap;background:rgba(var(--s1),.72);border:1px solid rgba(52,211,153,.5);color:var(--tx);backdrop-filter:blur(6px);will-change:transform}
.blbl ha-icon{--mdc-icon-size:13px;color:var(--green)}.blbl.unl{border-color:rgba(251,113,133,.7)}.blbl.unl ha-icon{color:var(--rose)}.blbl.na{border-color:var(--line)}.blbl.na ha-icon{color:var(--mu)}
.blbl button{display:inline-flex;margin-inline-start:2px;color:var(--mu)}.blbl button ha-icon{color:inherit}
.fb{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;width:10px;height:10px;border-radius:50%;background:rgba(148,163,184,.85);border:2px solid rgba(var(--s1),.8);box-shadow:0 2px 8px rgba(0,0,0,.5);display:grid;place-items:center;will-change:transform;transition:width .2s,height .2s,background .2s}
.fb::before{content:'';position:absolute;inset:-12px;border-radius:50%} /* a bigger tap area than the dot */
.fb.big{width:26px;height:26px;background:rgba(var(--s1),.8);border:1px solid rgba(var(--ink),.18)}.fb ha-icon{--mdc-icon-size:15px;color:var(--mu)}
.fb.on{background:var(--amber);box-shadow:0 0 12px -2px var(--amber)}.fb.on.big{background:rgba(251,191,36,.22);border-color:rgba(251,191,36,.7)}.fb.on ha-icon{color:var(--amber)}
.fb.on.tint{background:var(--lc);box-shadow:0 0 12px -2px var(--lc)}.fb.on.tint.big{background:color-mix(in srgb,var(--lc) 26%,transparent);border-color:color-mix(in srgb,var(--lc) 70%,transparent)}.fb.on.tint ha-icon{color:color-mix(in srgb,var(--lc) 80%,#fff)}
.fb.big.val,.fb.on.tint.big.val{background:rgba(var(--s1),.86)}.fb.val{width:auto;height:26px;padding:0 9px 0 6px;border-radius:13px;display:flex;align-items:center;gap:4px;white-space:nowrap}.fb.val b{font-size:12px;font-weight:700;color:var(--tx);font-variant-numeric:tabular-nums}
.fb.na{background:var(--rose)}.fb.na.big{background:rgba(244,63,94,.18);border-color:rgba(251,113,133,.6)}.fb.na ha-icon{color:var(--rose)}
[dir=rtl] .drawer{right:auto;left:12px;transform:translateX(calc(-100% - 20px));box-shadow:20px 0 50px -20px rgba(0,0,0,.6)}[dir=rtl] .drawer.open{transform:none}
[dir=rtl] .lvls{right:auto;left:12px}[dir=rtl] .legend{left:auto;right:12px}[dir=rtl] .lrow,[dir=rtl] .mrow{text-align:right}
[dir=rtl] #cv,[dir=rtl] .labels{direction:ltr}[dir=rtl] .lbl,[dir=rtl] .fb{direction:rtl}
[dir=rtl]{font-family:'Noto Kufi Arabic','SF Arabic','Noto Sans Arabic','Segoe UI',Tahoma,system-ui,sans-serif}
.rback{display:none} /* only on phones (below) */
.lvls{position:absolute;right:12px;bottom:12px;display:flex;flex-direction:column;gap:4px;padding:4px;border-radius:14px;background:rgba(var(--s1),.72);border:1px solid rgba(var(--ink),.1);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:1}
/* Replay the day: play, the time, the slider, back to now */
/* Replay the day: the picture of the house is drawn above its bar (scene.js _lens); --rp: the room the bar takes */
.rpbar{position:absolute;left:12px;right:12px;bottom:12px;display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:14px;background:rgba(var(--s1),.85);border:1px solid rgba(var(--ink),.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:2}
.rpbar[hidden]{display:none}.rpt{display:inline-flex;align-items:center;gap:6px;min-width:134px;padding:6px 8px;margin:-2px 0;border:0;border-radius:999px;background:none;color:inherit;font:inherit;cursor:pointer}.rpt b{text-align:start;font-size:12.5px;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}.rpt b::after{content:attr(data-w);display:block;height:0;overflow:hidden;visibility:hidden;white-space:pre}.rpt ha-icon{--mdc-icon-size:16px;color:var(--mu)}@media (hover:hover){.rpt:hover{background:rgba(var(--ink),.07)}}.rpbar input{flex:1;min-width:0;accent-color:var(--teal)}.rpbar .rpw{flex:1;font-size:12.5px;color:var(--mu);padding-inline-start:6px}.rpbar .ibtn{flex:none}
@media (pointer:coarse){.rpbar .ibtn,.pbbar .ibtn{width:44px;height:44px}.pbbar .rpt{min-height:44px}button.dclip::after{content:'';position:absolute;inset:-6px -4px}.seg.camseg button{position:relative;min-height:34px}.seg.camseg button::after{content:'';position:absolute;inset:-7px 0}}
.viewport.replaying .legend{display:none}.viewport.replaying .lvls{bottom:calc(var(--rp,60px) + 8px)}.viewport:has(.drawer.open) .rpbar{display:none}
@media (max-width:560px){.rpbar{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:0 12px}.rpbar[hidden]{display:none}.rpt{grid-area:1/2;justify-self:start;min-width:0;margin:-4px -8px -2px}.rpbar input{grid-area:2/2;width:100%;margin:2px 0 4px;box-sizing:border-box}.rpbar .ibtn{grid-area:1/1/3/2;align-self:center}.rpbar .ibtn:last-child{grid-area:1/3/3/4}.rpbar .rpw{grid-area:1/1/3/3}.rpbar .rpt b::after{content:none}}
.lvls button{display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:10px;font-size:12px;font-weight:600;color:var(--mu);min-height:36px}
.lvls button.on{background:rgba(45,212,191,.2);color:var(--teal)}.lvls ha-icon{--mdc-icon-size:16px}
.viewport:has(.drawer.open) .lvls{display:none}
@media (pointer:coarse){.lvls button{min-height:44px}}
.hint{position:absolute;left:50%;top:12px;transform:translate(-50%,-8px);width:max-content;max-width:min(460px,calc(100% - 24px));box-sizing:border-box;display:none;align-items:center;gap:8px;padding:8px 6px 8px 12px;padding-inline:12px 6px;border-radius:14px;background:rgba(var(--s1),.85);border:1px solid rgba(45,212,191,.45);font-size:12.5px;line-height:1.35;box-shadow:0 10px 30px -10px rgba(0,0,0,.6);z-index:4;opacity:0;transition:opacity .4s,transform .4s}
.hint.on{display:flex;opacity:1;transform:translate(-50%,0)}.hint>ha-icon{color:var(--teal);flex:none}.hint span{flex:1}.hint .ibtn{flex:none;width:32px;height:32px}
.ch .rnbtn{flex:none}.rnsave{width:100%;display:flex;justify-content:center;gap:8px;margin-top:10px}.rnsave span{flex:none}
.ordhint{display:flex;gap:8px;align-items:flex-start;padding:9px 11px;margin:4px 0 10px;border-radius:12px;font-size:11.5px;line-height:1.45;color:var(--mu);background:rgba(45,212,191,.08);border:1px solid rgba(45,212,191,.3)}.ordhint ha-icon{--mdc-icon-size:16px;color:var(--teal);flex:none}
.ordg{display:flex;align-items:center;justify-content:center;width:30px;height:34px;margin:-6px -4px -6px -6px;cursor:grab;touch-action:none;color:var(--mu)}.ordg ha-icon{color:var(--mu)!important}.ordrow.drag{outline:2px solid var(--teal);background:color-mix(in srgb,var(--teal) 14%,var(--panel2));cursor:grabbing;position:relative;z-index:1}.ordrow{cursor:default}.ordrow:active{transform:none}.ordrow>ha-icon{color:var(--mu)}.ordrow .ordb{display:flex;gap:6px;flex:none;overflow:visible}.ordrow{padding-block:6px}.ordrow .ordb .ibtn{width:34px;height:34px}.ordrow .ordb .ibtn[disabled]{opacity:.3;pointer-events:none}
.rnrow{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:10px;padding:8px 10px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);margin-bottom:6px}
.rnrow ha-icon{color:var(--mu);grid-row:span 2}.rnrow small{grid-column:2;font-size:10.5px;color:var(--mu);margin:2px 0 0;opacity:.8}
.rnrow input{font:inherit;font-size:13px;color:var(--tx);background:rgba(var(--ink),.05);border:1px solid var(--line);border-radius:8px;padding:7px 9px;min-width:0;width:100%}
.rnrow input:focus{outline:none;border-color:var(--teal);background:rgba(45,212,191,.08)}.rnrow.na{opacity:.6}
.wents{margin-top:12px}
:host(:not([editing])) .edit-only{display:none!important}
.hbtn{flex:none;display:grid;place-items:center;width:32px;height:32px;margin:-6px -6px -6px 2px;border-radius:9px;color:var(--mu);opacity:.65}
@media (hover:hover){.hbtn:hover{opacity:1;background:rgba(var(--ink),.08)}}.hbtn ha-icon{--mdc-icon-size:17px}.hbtn.confirm{opacity:1;color:var(--rose);background:rgba(244,63,94,.15);position:relative}
.hbtn.confirm::after{left:auto;right:0;transform:none} /* the tip sits over the eye button, kept inside the card at the right edge */
@media (pointer:coarse){.hbtn{width:40px;height:40px}}
.fgrp{border-radius:14px;margin-bottom:8px}.fgrp .lrow:last-child,.fgrp .mrow:last-child{margin-bottom:0}
.fhd{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:var(--mu);margin:2px 2px 6px}.fhd ha-icon{--mdc-icon-size:16px}
.fgrp.focus{padding:10px;background:rgba(45,212,191,.08);border:1px solid rgba(45,212,191,.45);margin-bottom:12px}.fgrp.focus .fhd{color:var(--tx);font-size:13px}.fgrp.focus .fhd ha-icon{color:var(--teal)}
.dfold{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;padding:8px;margin-bottom:6px;border-radius:10px;font-size:12px;color:var(--mu);border:1px dashed var(--line)}
.mrow.na{opacity:.6}.mrow.na b{color:var(--rose)}
@media (pointer:coarse){.lrow,.mrow{min-height:48px;padding:12px 14px;font-size:13.5px}.dfold{min-height:44px}.lbl{padding:7px 11px;font-size:12.5px}.drawer .ibtn{min-width:44px;min-height:44px}.fb.big{width:32px;height:32px}}
.dallh{display:flex;align-items:center;gap:6px;margin:12px 0 6px;min-height:28px}.dallh .dsec{margin:0;flex:1}.dallh.hid .dall{opacity:.45}.dallh .dalleye{width:30px;height:30px}
.dall{display:inline-flex;align-items:center;gap:6px;padding:5px 12px 5px 9px;border-radius:999px;border:1px solid var(--line);background:rgba(148,163,184,.1);color:var(--tx,inherit);font:inherit;font-size:12px;font-weight:600;cursor:pointer;transition:background .2s,border-color .2s}.dall ha-icon{--mdc-icon-size:16px;color:var(--mu)}.dall:active{transform:scale(.97)}.dall.on{background:rgba(251,191,36,.14);border-color:rgba(251,191,36,.45)}.dall.on ha-icon{color:var(--amber,#fbbf24)}
.dsec{font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:var(--mu);margin:12px 0 6px}
.svbtn{color:var(--amber);border-color:rgba(251,191,36,.55)}
.svshot{display:flex;align-items:center;gap:12px;padding:10px;border-radius:14px;background:var(--panel2);border:1px solid var(--line)}
.svshot img,.svshot i{width:84px;height:56px;border-radius:9px;object-fit:cover;flex:none;display:grid;place-items:center;background:var(--panel);color:var(--mu)}
.svshot b{display:block;font-size:13.5px}.svshot span{font-size:12.5px;color:var(--mu)}
.svseg{display:flex;gap:4px;padding:3px;border-radius:12px;border:1px solid var(--line);background:var(--panel)}
.svseg button{flex:1;padding:9px 6px;border-radius:9px;font-size:12.5px;color:var(--mu);cursor:pointer}
.svseg button.on{background:color-mix(in srgb,var(--teal) 22%,transparent);color:var(--teal);font-weight:650}.svseg button:disabled{opacity:.4;cursor:default}
.svsave{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:12px;padding:13px;border-radius:14px;background:var(--teal);color:#042f2a;font-weight:750;font-size:14.5px;cursor:pointer}
.svsave ha-icon{color:#042f2a}.svsave:disabled{opacity:.45;cursor:default}
.svback{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:8px;padding:11px;border-radius:14px;border:1px solid var(--line);color:var(--mu);font-size:13px;cursor:pointer}
.svback:disabled{opacity:.4;cursor:default}
.svnow{margin-top:10px;font-size:12px;color:var(--mu);text-align:center}
.svnote{display:flex;align-items:center;gap:6px;margin:8px 2px 0;font-size:11.5px;line-height:1.35;color:var(--mu)}.svnote ha-icon{--mdc-icon-size:15px;flex:none;color:var(--teal)}
.lrow,.mrow{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);margin-bottom:6px;font-size:12.5px;text-align:start;cursor:pointer}
.lrow span,.mrow span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lrow b,.mrow b{font-size:11.5px;color:var(--mu);font-weight:600}
.lrow ha-icon,.mrow ha-icon{color:var(--mu)}
.lrow.on{background:linear-gradient(100deg,rgba(251,191,36,.25),rgba(251,191,36,.05));border-color:rgba(251,191,36,.5)}.lrow.on ha-icon{color:var(--amber);filter:drop-shadow(0 0 6px var(--amber))}.lrow.on b{color:var(--amber)}
.lrow.on.cool{background:linear-gradient(100deg,rgba(96,165,250,.25),transparent);border-color:rgba(96,165,250,.5)}.lrow.on.cool ha-icon{color:var(--blue);filter:none}
/* a light's row in its real color */
.lwrap.on.tint{background:color-mix(in srgb,var(--lc) 9%,transparent)}
.lrow.on.tint{background:linear-gradient(100deg,color-mix(in srgb,var(--lc) 34%,transparent),color-mix(in srgb,var(--lc) 7%,transparent));border-color:color-mix(in srgb,var(--lc) 60%,transparent)}
.lrow.on.tint ha-icon{color:color-mix(in srgb,var(--lc) 80%,#fff);filter:drop-shadow(0 0 6px var(--lc))}.lrow.on.tint b{color:color-mix(in srgb,var(--lc) 60%,#fff)}
:host([look=light]) .lrow.on.tint :is(ha-icon,b){color:color-mix(in srgb,var(--lc) 75%,#000)}
/* light look: a white light still looks on: the row and its slider keep the light's color inside an outline a shade darker (the
   slider's: a 6 px bar in the outline's color under a 4 px one in the light's, on its filled part only), its words and the "Light on" pill are darker */
:host([look=light]) .lrow.on.tint{border-color:color-mix(in srgb,var(--lc) 75%,#000)}
:host([look=light]) .lwrap.on.tint .sl{--so:color-mix(in srgb,var(--lc) 75%,#000);background:linear-gradient(var(--sa,90deg),var(--c) var(--p),transparent var(--p)) center/calc(100% - 2px) 4px no-repeat,linear-gradient(var(--sa,90deg),var(--so) var(--p),rgba(var(--ink),.1) var(--p));background-clip:padding-box}
:host([look=light]) [dir=rtl] .lwrap.on.tint .sl{--sa:270deg}
:host([look=light]) .lwrap.on.tint .sl::-webkit-slider-thumb{box-shadow:0 0 0 1px var(--so),0 2px 8px rgba(0,0,0,.4)}
:host([look=light]) .lwrap.on.tint .sl::-moz-range-thumb{box-shadow:0 0 0 1px var(--so)}
:host([look=light]) .lrow.on.tint b{color:color-mix(in srgb,var(--lc) 50%,#000)}
:host([look=light]) .pill.tint{color:color-mix(in srgb,var(--c) 45%,#0f172a);border-color:color-mix(in srgb,color-mix(in srgb,var(--c) 60%,#000) 45%,transparent)}
.mrow .m2 small{display:block;font-size:10.5px;color:var(--mu);margin-top:1px;font-weight:400}.mrow.on .m2 small{color:color-mix(in srgb,var(--teal) 70%,var(--mu))}
.mrow.on{border-color:rgba(45,212,191,.5);background:rgba(45,212,191,.12)}.mrow.on ha-icon,.mrow.on b{color:var(--teal)}
ha-icon.spin{animation:spin 1.2s linear infinite}
.empty{display:flex;gap:8px;align-items:center;font-size:12px;color:var(--mu);padding:10px}
.roomstrip{display:flex;gap:8px;margin-top:12px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}
.rchip{display:flex;align-items:center;gap:7px;padding:8px 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);font-size:12px;white-space:nowrap;flex:none;transition:.2s}
.rchip ha-icon{--mdc-icon-size:16px;color:var(--mu)}.rchip b{font-size:12px}
.rchip.lit{border-color:rgba(251,191,36,.35)}.rchip.lit ha-icon{color:var(--amber)}
.rchip.sel{background:rgba(45,212,191,.18);border-color:var(--teal)}

/* energy */
.flow{position:relative;height:170px;width:300px;max-width:100%;margin:-4px auto 8px}
.flowsvg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.fl{fill:none;stroke:rgba(var(--ink),.08);stroke-width:3;stroke-linecap:round}
.fl.act{stroke-dasharray:2 12;stroke-width:4;animation:dash 1s linear infinite}
.fl.act.sun{stroke:#fbbf24;filter:drop-shadow(0 0 4px #fbbf24)}.fl.act.grid{stroke:#60a5fa;filter:drop-shadow(0 0 4px #60a5fa)}.fl.act.exp{stroke:#34d399;filter:drop-shadow(0 0 4px #34d399)}
.fl.act.dev{stroke:#a78bfa;stroke-width:3;filter:drop-shadow(0 0 3px #a78bfa)}
.n-dev{top:212px;width:92px;transform:translateX(-50%)}.n-dev ha-icon{--mdc-icon-size:18px;width:36px;height:36px;background:rgba(167,139,250,.14);color:#c4b5fd}
.n-dev b{font-size:13px}.n-dev span{max-width:92px;overflow:hidden;text-overflow:ellipsis}
.fl.s1{animation-duration:.45s}.fl.s2{animation-duration:.8s}.fl.s3{animation-duration:1.4s}.fl.s4{animation-duration:2.2s}
@keyframes dash{to{stroke-dashoffset:-28}}
.node{position:absolute;display:flex;flex-direction:column;align-items:center;width:96px;cursor:pointer;line-height:1.15}
.node ha-icon{--mdc-icon-size:24px;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;margin-bottom:4px}
.node b{font-size:15px;font-weight:700}.node span{font-size:10.5px;color:var(--mu);white-space:nowrap}
.n-sun{left:50%;top:-4px;transform:translateX(-50%)}.n-sun ha-icon{background:rgba(251,191,36,.16);color:var(--amber)}
.n-grid{left:6px;top:96px}.n-grid ha-icon{background:rgba(96,165,250,.16);color:var(--blue)}.n-grid.exp ha-icon{background:rgba(52,211,153,.18);color:var(--green)}
.n-home{right:6px;top:96px}.n-home ha-icon{background:rgba(167,139,250,.18);color:var(--violet)}
/* the glow: power flowing through the bubble (none at 0 W) */
.node ha-icon{transition:box-shadow .4s}
.n-sun.on ha-icon{box-shadow:0 0 24px -6px var(--amber)}
.n-grid.on ha-icon{box-shadow:0 0 24px -6px var(--blue)}.n-grid.exp.on ha-icon{box-shadow:0 0 24px -6px var(--green)}
.n-home.on ha-icon{box-shadow:0 0 24px -6px var(--violet)}
.n-dev.on ha-icon{box-shadow:0 0 18px -7px var(--violet)}
.spark{margin:26px 0 12px;min-height:150px}
.spk-wrap{display:grid;grid-template-columns:max-content 1fr;column-gap:6px;grid-template-rows:120px 16px}
.spk-y{position:relative;font-size:9.5px;font-variant-numeric:tabular-nums}.spk-y i{display:block;visibility:hidden;height:0;font-style:normal}.spk-y::before{content:'kW';position:absolute;top:-15px;left:0;font-size:9px;color:var(--mu);opacity:.7}.spk-y span{position:absolute;right:0;transform:translateY(-50%);line-height:1;color:var(--mu)}
.spk{position:relative;touch-action:pan-y;cursor:crosshair}.spk svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.spk-g line{stroke:rgba(var(--ink),.07);stroke-width:1;vector-effect:non-scaling-stroke}.spk-g line.z{stroke:rgba(var(--ink),.28)}
.spk-v{stroke:rgba(var(--ink),.05);stroke-width:1;vector-effect:non-scaling-stroke}
.spk-now{stroke:rgba(45,212,191,.7);stroke-width:1;stroke-dasharray:3 3;vector-effect:non-scaling-stroke}
.spk-x{grid-column:2;position:relative}.spk-x span{position:absolute;top:3px;transform:translateX(-50%);font-size:9.5px;color:var(--mu)}.spk-x span:first-child{transform:none}.spk-x span:last-child{transform:translateX(-100%)}
.spk-pk{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px rgba(var(--ink),.18);pointer-events:none}
.spk-pk em{position:absolute;bottom:9px;left:50%;transform:translateX(-50%);font-style:normal;font-size:9.5px;font-weight:700;white-space:nowrap;color:#fff;background:rgba(var(--s1),.75);padding:1px 5px;border-radius:6px}
.spk-cur{position:absolute;top:0;bottom:0;width:1px;background:rgba(var(--ink),.55);pointer-events:none}
.spk-tip{position:absolute;top:2px;margin-left:8px;padding:6px 8px;border-radius:10px;background:rgba(var(--s1),.92);border:1px solid var(--line);font-size:10.5px;display:flex;flex-direction:column;gap:2px;white-space:nowrap;pointer-events:none;z-index:2}
.spk-tip.l{transform:translateX(-100%);margin-left:-8px}.spk-tip b{font-size:11px}.spk-tip span{display:flex;align-items:center;gap:5px;color:var(--mu)}.spk-tip i{width:8px;height:8px;border-radius:2px}
.sk-lg i.dash,.spk-tip i.dash{background:none!important;border-top:2px dashed #e7ecf6;height:0;width:12px;border-radius:0}
.sk-lg button{display:flex;align-items:center;gap:4px;font-size:10px;color:var(--mu);padding:2px 0}.sk-lg button.off{opacity:.35;text-decoration:line-through}
.ehtop{display:flex;flex-direction:column;gap:10px;margin-bottom:12px}
/* the periods: one row of equal buttons (labels kept on phones too) */
.seg.ehseg{display:grid;grid-template-columns:repeat(5,1fr);gap:2px}
.seg.ehseg button{justify-content:center;padding:7px 4px;gap:4px;min-width:0;white-space:nowrap}.seg.ehseg button span{display:inline;overflow:hidden;text-overflow:ellipsis}.seg.ehseg button ha-icon{--mdc-icon-size:15px;flex:none}
/* ‹ period › : the name, with its dates (or the way back to the current one) under it */
.ehnav{display:grid;grid-template-columns:36px 1fr 36px;align-items:center;gap:8px;padding:5px;border-radius:14px;background:var(--panel2);border:1px solid var(--line)}
.ehnav .ibtn{width:36px;height:36px}.ehnav .ibtn[disabled]{opacity:.3;pointer-events:none}
.ehlbl{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;text-align:center}.ehlbl b{font-size:14.5px}.ehlbl small{font-size:11px;color:var(--mu)}
/* custom period: From → To, quick picks */
/* Energy History → Custom: ‹ the range › (a tap opens the picker), and the picker sheet, laid out like Home Assistant's
   Energy one: the month with the range drawn across it, Cancel / Select */
.ehrange{display:flex;align-items:center;justify-content:center;gap:9px;min-width:0;padding:4px 10px;border-radius:10px;background:none;border:0;color:var(--tx);font:inherit;cursor:pointer}
.ehrange span{display:flex;flex-direction:column;align-items:center;min-width:0}.ehrange b{font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.ehrange small{font-size:11px;color:var(--mu)}
@media (hover:hover){.ehrange:hover{background:rgba(var(--ink),.05)}}
.drpm{display:grid;grid-template-columns:36px 1fr 36px 36px;align-items:center;gap:4px;margin:6px 0 4px}.drpm b{text-align:center;font-size:15px}
.drpm .ibtn{width:36px;height:36px}.drpm .ibtn[disabled]{opacity:.3;pointer-events:none}[dir=rtl] .drpm .ibtn:is(:first-child,:last-child) ha-icon{transform:scaleX(-1)}
.drpt{display:inline-flex;align-items:center;justify-content:center;gap:2px;justify-self:center;padding:6px 6px 6px 12px;border:0;border-radius:999px;background:none;color:var(--tx);font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.drpt ha-icon{--mdc-icon-size:20px;color:var(--mu)}@media (hover:hover){.drpt:hover{background:rgba(var(--ink),.07)}}
.drpgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:8px 0 4px}
.drpc{height:52px;border:0;border-radius:999px;background:none;color:var(--tx);font:inherit;font-size:15px;font-variant-numeric:tabular-nums;cursor:pointer}
.drpc.rg{background:rgba(45,212,191,.22)}.drpc.pk{background:var(--teal);color:#04121a;font-weight:700}.drpc[disabled]{opacity:.25;cursor:default}
@media (hover:hover){.drpc:not([disabled],.pk,.rg):hover{background:rgba(var(--ink),.07)}}
:host([look=light]) .drpc.pk{color:#fff}
.drpwd,.drpwk{display:grid;grid-template-columns:repeat(7,1fr)}
.drpwd span{padding:8px 0;text-align:center;font-size:12px;font-weight:600;color:var(--mu)}
.drpwk{margin-bottom:4px}
.drpd{height:40px;padding:0;border:0;background:none;color:var(--tx);font:inherit;font-size:14px;font-variant-numeric:tabular-nums;cursor:pointer}
.drpd span{display:grid;place-items:center;height:100%}
.drpd.out{color:var(--mu);opacity:.6}.drpd.today:not(.start,.end){color:var(--teal);font-weight:700}.drpd[disabled]{opacity:.25;cursor:default}
@media (hover:hover){.drpd:not([disabled],.start,.end,.in):hover span{background:rgba(var(--ink),.07);border-radius:999px}}
.drpd.in{background:rgba(45,212,191,.22)}
.drpd:is(.start,.end){background:var(--teal);color:#04121a;font-weight:700}
.drpd.start{border-start-start-radius:999px;border-end-start-radius:999px}.drpd.end{border-start-end-radius:999px;border-end-end-radius:999px}
:host([look=light]) .drpd:is(.start,.end){color:#fff}
.rpq{margin-top:4px}.rpq button{flex:1 1 auto;justify-content:center}.rphint{margin-top:4px;text-align:center;font-size:11.5px;color:var(--mu)}.rptimes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.rptimes .cfl{margin:0}.drpok ha-icon{--mdc-icon-size:18px;margin-inline-end:4px;vertical-align:-4px}
.drpfoot{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
.drpfoot button{padding:9px 18px;border-radius:999px;border:0;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.drpcancel{background:none;color:var(--teal)}.drpok{background:var(--teal);color:#04121a}.drpok[disabled]{opacity:.4;cursor:default}
:host([look=light]) .drpok{color:#fff}
/* the device list's header: the whole period, or the bar picked (its use, and the way back) */
.ehdh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 0 6px;min-height:28px}.ehdh .dsec{margin:0}
.ehdh:not(.on){flex-direction:column;align-items:flex-start;gap:2px}.ehdh>.mu{font-size:11px;color:var(--mu)}
.ehdh.on{padding:8px 10px;border-radius:12px;background:rgba(45,212,191,.08);border:1px solid rgba(45,212,191,.35)}
.ehdh.on>div{display:flex;flex-direction:column;gap:2px;min-width:0}.ehdh.on b{font-size:13px}.ehdh.on span{font-size:11.5px;color:var(--mu)}
.ehdh i{font-style:normal}.ehdh i.green{color:var(--green)}.ehdh i.blue{color:#60a5fa}
.ehx0{display:inline-flex;align-items:center;gap:4px;flex:none;padding:5px 10px;border-radius:999px;border:1px solid rgba(45,212,191,.45);background:transparent;color:var(--teal);font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}.ehx0 ha-icon{--mdc-icon-size:14px}
.crow.ehrow.zero{opacity:.5}.crow.ehrow .ehdc{display:block;font-size:10.5px;margin-top:1px}
.kpis.four{grid-template-columns:repeat(4,1fr)}.kpis.two,.pwbig.two{grid-template-columns:repeat(2,1fr)}.nosun .n-grid,.nosun .n-home{top:0}.nosun .n-dev{top:116px}.kpis.one{grid-template-columns:1fr}.kpis b.amber{color:var(--amber)}.kpis b.green{color:var(--green)}
.ehchart{position:relative;padding-left:30px;margin-top:8px}.ehchart svg{display:block;width:100%;height:150px;overflow:visible}
.ehchart .gl{stroke:rgba(var(--ink),.08);stroke-width:1;vector-effect:non-scaling-stroke}
.ehchart .hit{fill:transparent;cursor:pointer}.ehchart g.sel rect:not(.hit){filter:brightness(1.35)}.ehchart g.sel .hit{fill:rgba(var(--ink),.07)}.ehchart g.dim rect:not(.hit){opacity:.4}
.ehy{position:absolute;left:0;top:0;height:150px;width:26px}.ehy i{position:absolute;right:0;transform:translateY(-50%);font-style:normal;font-size:9.5px;color:var(--mu)}
.ehx{display:grid;margin-top:4px;direction:ltr}.ehx i{font-style:normal;font-size:9.5px;color:var(--mu);text-align:center;white-space:nowrap;overflow:visible}
.ehlg{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 2px}.ehlg .lg{display:flex;align-items:center;gap:5px;font-size:11px;padding:4px 9px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);cursor:pointer}
.ehlg .lg i{width:9px;height:9px;border-radius:3px}.ehlg .rst{color:var(--teal)}.ehlg .rst ha-icon{--mdc-icon-size:13px}
.crow.ehrow{padding:5px 6px;border-radius:10px;border:1px solid transparent}
.crow.ehrow em{font-style:normal;font-size:10.5px;color:var(--mu);text-align:end}
.crow.ehrow.on{background:color-mix(in srgb,var(--c) 12%,transparent);border-color:color-mix(in srgb,var(--c) 45%,transparent)}.crow.ehrow.on ha-icon{color:var(--c)}
.crow.untr{cursor:default}.eh-msg{padding:40px 0;text-align:center}
.sk-lg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:10px;color:var(--mu);margin:6px 0 0}.sk-lg span{display:flex;align-items:center;gap:4px}.sk-lg span:last-child{margin-left:auto}.sk-lg i{width:8px;height:8px;border-radius:2px}
.sk-empty{font-size:11px;color:var(--mu);padding:20px 0;text-align:center}
.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}
.kpis div{padding:9px 10px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);display:flex;flex-direction:column;cursor:pointer;min-width:0}
.kpis span{font-size:10.5px;color:var(--mu)}.kpis b{font-size:15px;font-weight:700;white-space:nowrap}.kpis em{font-style:normal;font-size:11px;color:var(--green)}
.kpis.small b{font-size:12.5px}
/* units beside numbers (kWh, W, %): small and grey, whatever the number's color */
.kpis b small,.crow b small,.ehdh small{color:var(--mu);opacity:1;font-weight:600;white-space:nowrap}
.pill.pillsw{display:inline-flex;align-items:center;gap:4px;cursor:pointer;font:inherit;font-size:11px;font-weight:600}.pill.pillsw ha-icon{--mdc-icon-size:16px}
.pill.tankpill{display:inline-flex;align-items:center;gap:3px;cursor:pointer;white-space:nowrap}.pill.tankpill ha-icon{--mdc-icon-size:13px}
/* Energy History tiles: number + unit stay on one line; on narrow phones the text shrinks with the row's width */
.kpis.eh4{container-type:inline-size}.kpis.eh4 b{font-size:min(15px,3.9cqw)}.kpis.eh4 b small{font-size:max(.62em,8px);margin-left:1px}
.kpis.e4 div{padding:8px 8px}.kpis.e4 b{white-space:normal;line-height:1.15}.kpis.e4 b small{white-space:nowrap}
/* energy: the battery (flow bubble under Grid / Home, its lines), costs, gauges, Compare, gas & water, sub-devices */
.n-bat{left:50%;transform:translateX(-50%)}.n-bat ha-icon{background:rgba(45,212,191,.16);color:#2dd4bf}.n-bat.on ha-icon{box-shadow:0 0 24px -6px #2dd4bf}
.n-bat span em{font-style:normal;color:#2dd4bf;font-weight:600}.batbar{display:block;width:54px;height:4px;margin-top:4px;border-radius:2px;background:rgba(var(--ink),.1);overflow:hidden}.batbar i{display:block;height:100%;background:#2dd4bf;border-radius:2px}
.fl.act.bat{stroke:#2dd4bf;filter:drop-shadow(0 0 4px #2dd4bf)}
.pwbig.four{grid-template-columns:repeat(2,1fr)}
.kpis em.ecost{color:var(--amber);font-weight:600;margin-top:1px;white-space:nowrap}.kpis small.efrom{font-size:10px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ehcost{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 22px}.ehcost.two{grid-template-columns:repeat(2,1fr)}
.ehcost>div{padding:9px 10px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);display:flex;flex-direction:column;min-width:0}
.ehcost>div[data-act]{cursor:pointer}.ehcost span{font-size:10.5px;color:var(--mu)}.ehcost b{font-size:15px;font-weight:700;white-space:nowrap}.ehcost b.red{color:#f87171}.ehcost b.green{color:var(--green)}.ehcost b.amber{color:var(--amber)}
.ehcost em{font-style:normal;font-size:10.5px;color:var(--green);margin-top:2px}
.seg.ehseg.cchseg{grid-template-columns:repeat(3,1fr);margin-bottom:12px}
.cchd{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 10px;margin:0 2px 8px}.cchd b{font-size:15px;font-weight:700}.cchd span{font-size:12px;color:var(--mu)}
.kpis.cchk div{cursor:default}.ehchart.cchc{margin:14px 0}.cchb{fill:var(--green)}.ehchart.cchc g.sel .cchb{filter:none}
.mrow .cchv{color:var(--tx);font-size:13.5px;text-align:end;font-variant-numeric:tabular-nums}.cchv small{color:var(--mu);font-weight:600;margin-inline-start:2px}.cchv>small{opacity:1;display:block;font-size:11.5px;color:var(--amber);margin:1px 0 0}
.cchl{margin-bottom:10px}.cchn{display:flex;align-items:flex-start;gap:8px;margin:8px 2px 2px;font-size:11.5px;line-height:1.4;color:var(--mu)}.cchn ha-icon{--mdc-icon-size:16px;flex:none}
.gauges{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:6px;margin:0 0 22px}
.gauge{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:10px 6px 9px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);min-width:0}.gauge[data-act]{cursor:pointer}
.gauge svg{width:58px;height:58px;transform:rotate(135deg)}.gauge circle{fill:none;stroke-width:4;stroke-linecap:round}.gtrack{stroke:rgba(var(--ink),.1);stroke-dasharray:75 100}
.gauge>b{position:absolute;top:30px;left:0;right:0;font-size:14px;font-weight:700}.gauge>b small{font-size:9px}
.gauge>span{font-size:11.5px;font-weight:600;margin-top:-6px}.gauge>small{font-size:10px;color:var(--mu);margin:1px 0 0;opacity:1;line-height:1.25}
.seg.ehseg.six{grid-template-columns:repeat(6,1fr)}.seg.ehseg button.ehcmp.on{color:var(--teal)}

.ehtabs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px}.ehtabs button{justify-content:center;padding:7px 4px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ehwrap .ehpn:not(.on){display:none}
@container app (max-width:560px){.ehtop .ehseg{grid-template-columns:repeat(4,1fr) 44px}.ehtop .ehseg.six{grid-template-columns:repeat(4,1fr) 44px 44px}.ehseg button.ehcust span,.ehseg button.ehcmp span{display:none}.ehseg button.ehcust ha-icon,.ehseg button.ehcmp ha-icon{--mdc-icon-size:18px}}
.ehprev{fill:rgba(var(--ink),.05);stroke:rgba(var(--ink),.38);stroke-width:1;stroke-dasharray:3 2;vector-effect:non-scaling-stroke}.ehlg .lg i.prev{background:rgba(var(--ink),.06);border:1px dashed rgba(var(--ink),.45)}
.ehcmpl{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;margin:0 0 10px;padding:9px 12px;border-radius:14px;border:1px solid var(--line);background:var(--panel2);font-size:12px;color:var(--mu)}
.ehcmpl ha-icon{--mdc-icon-size:18px}.ehcmpl strong{font-size:17px;font-weight:700}.ehcmpl span b{color:var(--tx)}
.ehcmpl{flex-wrap:nowrap;gap:6px}.ehcmpl strong{font-size:15px;white-space:nowrap}.ehcmpl .sht{display:block;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ehcmpl.down{border-color:rgba(52,211,153,.4)}.ehcmpl.down ha-icon,.ehcmpl.down strong{color:var(--green)}.ehcmpl.up{border-color:rgba(251,191,36,.4)}.ehcmpl.up ha-icon,.ehcmpl.up strong{color:var(--amber)}
.gws{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px;margin:12px 0 4px}
.gwt{display:flex;flex-direction:column;padding:10px 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);cursor:pointer;min-width:0}
.gwh{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600}.gwh ha-icon{--mdc-icon-size:17px;color:var(--c)}
.gwt>b{font-size:19px;font-weight:700;margin-top:4px}.gwt>small{font-size:10.5px;color:var(--mu);margin:0;opacity:1}
.gwb{display:flex;align-items:flex-end;gap:2px;height:28px;margin-top:8px}.gwb i{flex:1;min-width:1px;background:var(--c);opacity:.8;border-radius:2px 2px 0 0}
.crow.ehrow.sub{margin-inline-start:calc(var(--d,1) * 16px);border-inline-start:2px solid rgba(var(--ink),.08);border-radius:0 10px 10px 0}
.fc .fcsrc{display:flex;align-items:center;gap:4px;font-size:10px;color:var(--blue);margin:3px 0 0;opacity:1}.fc .fcsrc ha-icon{--mdc-icon-size:12px}
/* the rows share the columns: names and values take what they need, the bar gets all the rest */
.cons{display:grid;grid-template-columns:fit-content(45%) minmax(30px,1fr) fit-content(38%);gap:6px 9px;margin-top:6px}.cons.eh{grid-template-columns:fit-content(45%) minmax(30px,1fr) max-content max-content}.cons>*{grid-column:1/-1}
.crow{display:grid;grid-template-columns:subgrid;align-items:center;font-size:12px;cursor:pointer}.crow .cn{display:flex;align-items:center;gap:8px;min-width:0}.crow .cn ha-icon{flex:none;width:20px}.crow .cn span{min-width:0}
@supports not (grid-template-columns:subgrid){.crow{grid-template-columns:112px 1fr 62px;column-gap:10px}.crow.ehrow{grid-template-columns:minmax(98px,138px) 1fr 74px 34px}}
.crow ha-icon{--mdc-icon-size:16px;color:var(--mu)}.crow span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.crow b{text-align:end;font-size:12px}
.bar{height:6px;border-radius:3px;background:rgba(var(--ink),.06);overflow:hidden}.bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#8b5cf6,#22d3ee);transition:width .6s}

/* water */
.water{display:flex;gap:12px}
.tank{position:relative;width:104px;flex:none;height:180px;border-radius:22px;background:rgba(var(--ink),.04);border:1px solid var(--line);overflow:hidden;cursor:pointer}
.liquid{position:absolute;left:0;right:0;bottom:0;height:var(--lvl);background:linear-gradient(180deg,color-mix(in srgb,var(--c) 75%,transparent),color-mix(in srgb,var(--c) 35%,#0b1222));transition:height 1s}
.wave{position:absolute;left:0;top:-9px;width:200%;height:10px;fill:color-mix(in srgb,var(--c) 75%,transparent);animation:wave 3s linear infinite}
@keyframes wave{to{transform:translateX(-50%)}}
.tank-lbl{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;text-shadow:0 2px 8px rgba(0,0,0,.6)}
.tank-lbl b{font-size:26px;font-weight:800}.tank-lbl span{font-size:10px;color:#dbeafe;padding:0 6px}
.wtiles{flex:1;display:flex;flex-direction:column;gap:6px;min-width:0}
.wtiles .tile{padding:8px 10px}
ha-icon.pulse{animation:none;color:var(--teal)}

/* car */
.csoc{margin-top:8px;cursor:pointer;min-width:110px}.csoc .bar{height:6px;border-radius:3px;background:rgba(var(--ink),.08);overflow:hidden}.csoc .bar i{display:block;height:100%;border-radius:3px}
.csoc em{display:block;font-style:normal;font-size:11.5px;color:var(--mu);margin-top:4px}
.carviz{position:relative;display:flex;align-items:center;gap:8px;margin-bottom:10px;cursor:pointer}
.carviz svg{width:62%;max-width:270px;flex:none;overflow:visible}
.carviz .body{fill:url(#cbody);stroke:rgba(var(--ink),.32);stroke-width:.9;transition:stroke .3s}
.carviz .glass{fill:url(#cglass);stroke:none}.carviz .pillar{fill:#07090c}.carviz .cpil{fill:#52575e}
.carviz .chrome{fill:none;stroke:#cfd5dc;stroke-width:.8;stroke-linejoin:round;opacity:.85}
.carviz .rail{fill:none;stroke:#c6ccd4;stroke-width:1.5;stroke-linecap:round}.carviz .rail.feet{stroke-width:1.2}
.carviz .spoiler{fill:#2a2e33}.carviz .roofk{fill:none;stroke:#0b0d10;stroke-width:3.4;stroke-linecap:round}.carviz .clad{fill:#0a0b0d}
.carviz .accent{fill:none;stroke:#38bdf8;stroke-width:1.3;stroke-linecap:round;filter:drop-shadow(0 0 2px rgba(56,189,248,.9))}
.carviz .tail{fill:#ef4444;filter:drop-shadow(0 0 2.5px rgba(239,68,68,.9))}.carviz .head{fill:#e0f2fe;filter:drop-shadow(0 0 2.5px rgba(224,242,254,.9))}.carviz .drl{fill:#f1f5f9;opacity:.9}
.carviz .line{fill:none;stroke:rgba(var(--ink),.18);stroke-width:.7}.carviz .handle{fill:rgba(var(--ink),.32)}.carviz .mirror{fill:#3e4248;stroke:rgba(var(--ink),.3);stroke-width:.6}
.carviz .tire{fill:#040506;stroke:#1f2937;stroke-width:1.4}.carviz .rim{fill:#30353d}.carviz .lip{fill:none;stroke:#aab2bd;stroke-width:.7}.carviz .spoke{stroke:#d7dde4;stroke-width:1.4;stroke-linecap:round}.carviz .hub{fill:#15181c;stroke:#c7cdd5;stroke-width:.8}
.carviz .cbar{fill:rgba(var(--ink),.08)}.carviz .cbarf{fill:url(#cg)}
.car.charging .cbarf{animation:charge 2s ease-in-out infinite}.car.charging .body{stroke:var(--green);filter:drop-shadow(0 0 6px rgba(52,211,153,.5))}
@keyframes charge{0%{width:0}100%{width:64px}}
.cpow{display:flex;flex-direction:column}.cpow b{font-size:22px;font-weight:700}.cpow span{font-size:11px;color:var(--mu)}

/* bottom */
.camgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.cam{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:#0b1222 linear-gradient(135deg,#0f172a,#111827);cursor:pointer;border:1px solid var(--line)}
.cam img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .5s}.cam img.ok{opacity:1}
.camlive{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.camlive>*{display:block;width:100%;height:100%;--ha-card-border-radius:0;--ha-card-border-width:0;--ha-card-box-shadow:none;--ha-card-background:transparent}
.camlive>img{object-fit:cover}
.cam-ov{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:9px;background:linear-gradient(180deg,rgba(0,0,0,.45),transparent 35%,transparent 55%,rgba(0,0,0,.75))}
.cam-top{display:flex;justify-content:space-between;align-items:center}
.live{display:flex;align-items:center;gap:5px;font-size:10px;font-weight:700;letter-spacing:1px;padding:3px 7px;border-radius:6px;background:rgba(0,0,0,.45)}
.live i{width:7px;height:7px;border-radius:50%;background:var(--green)}.live.mo{background:rgba(244,63,94,.85)}.live.mo i{background:#fff;animation:blink .8s infinite}
.tags{display:flex;gap:4px}.tag{display:flex;align-items:center;gap:3px;font-style:normal;font-size:10px;font-weight:600;padding:3px 7px;border-radius:6px}
.tag ha-icon{--mdc-icon-size:12px}.tag.p{background:rgba(251,191,36,.9);color:#111}.tag.c{background:rgba(96,165,250,.9);color:#0b1222}.tag.d{background:rgba(244,63,94,.92);color:#fff}
@container app (max-width:359px){.pbbar .rpt ha-icon{display:none}}
/* Playback (panels/playback.js): the Live / Playback switch beside the face badge, a moment of the past on every camera, its time bar */
.camh h3{flex:1 0 auto}.camh .tankpill{flex:0 1 auto;min-width:0}.camh .tankpill ha-icon{flex:none}.camh .tankpill>span{min-width:0;overflow:hidden;text-overflow:ellipsis}.seg.camseg{flex:none}.seg.camseg button{padding:6px 10px}.seg.camseg button ha-icon{--mdc-icon-size:16px}
.cam.past>img{display:none}.cam.past .live{letter-spacing:.3px;font-size:11px;color:var(--amber);background:rgba(0,0,0,.62);font-variant-numeric:tabular-nums}.cam.past .live ha-icon{--mdc-icon-size:13px}.tag.a{background:rgba(52,211,153,.92);color:#06281c}.tag bdi{max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.camlive ha-hls-player,.camlive video{--video-max-height:none;display:block;width:100%;height:100%;object-fit:cover}.cam-ov.none{background:#0b1222}
.pbscr{position:absolute;inset:0;overflow:hidden;background:#000;opacity:0;pointer-events:none}.pbscr.on{opacity:1}.pbscr>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.pbvid .pbscr>*{object-fit:contain}.pbscr>.w{opacity:0}
.camno{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:0 14px;text-align:center;font-size:12px;color:#cbd5e1;pointer-events:none}.camno ha-icon{--mdc-icon-size:24px;opacity:.8}
.cam.past:not([data-act]){cursor:default}
.pbbar{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:3;display:grid;grid-template-columns:auto auto minmax(0,1fr) auto auto;align-items:center;gap:8px;margin-top:10px;padding:6px 8px;border-radius:16px;background:var(--sheet);border:1px solid var(--line);box-shadow:0 12px 30px -18px rgba(0,0,0,.7)}
.pbbar .rpt{margin:0;min-width:0;min-height:36px}.pbbar .rpt b{min-width:0;overflow:hidden;text-overflow:ellipsis}.pbbar .rpt ha-icon{flex:none}[dir=rtl] .pbbar [data-act=pbstep] ha-icon{transform:scaleX(-1)}.pbbar button:disabled{opacity:.4;cursor:default}
.pbtrk{position:relative;height:36px;display:grid;align-items:center}.pbtrk .dtrack{height:18px;width:100%}.pbtrk .dtrack i{background:var(--mu)}.pbtrk .dtrack i.p{background:var(--amber)}.pbtrk .dtrack i.c{background:var(--blue)}.pbtrk .dtrack i.a{background:var(--green)}
.pbtrk input{position:absolute;inset:0;width:100%;height:100%;margin:0;background:none;-webkit-appearance:none;appearance:none;cursor:pointer}.pbtrk input::-webkit-slider-runnable-track{height:100%;background:none}.pbtrk input::-moz-range-track{height:100%;background:none}
.pbtrk input::-webkit-slider-thumb{-webkit-appearance:none;width:6px;height:30px;margin-top:3px;border:0;border-radius:3px;background:var(--hi);box-shadow:0 0 0 2px var(--sheet),0 2px 6px rgba(0,0,0,.5)}.pbtrk input::-moz-range-thumb{width:6px;height:30px;border:0;border-radius:3px;background:var(--hi);box-shadow:0 0 0 2px var(--sheet),0 2px 6px rgba(0,0,0,.5)}
.pbtrk input:focus-visible{outline:2px solid var(--teal);outline-offset:1px;border-radius:8px}
.rptimes.one{grid-template-columns:1fr}
.cam.past .cam-bot>ha-icon{--mdc-icon-size:18px;margin-inline-start:auto}
.sheet.pbp{width:min(1160px,calc(100% - 48px));max-height:94vh;padding:18px 20px}.pbp .sh-h>ha-icon{color:var(--teal)}.pbp .ppcams{flex:none;flex-direction:row}.pbp .ppcams[hidden],.pbp .almore[hidden],.ppdaybar[hidden]{display:none}
.ppcam{position:relative;align-self:flex-start;display:flex;align-items:center;gap:3px;max-width:100%}.ppcam ha-icon{--mdc-icon-size:18px}.pbp select,.ppday input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;font-size:16px}.pbp select option{color:#111;background:#fff}.ppday input::-webkit-calendar-picker-indicator{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;cursor:pointer}:is(.ppcam,.ppday label,.ppchips label):has(:focus-visible){outline:2px solid var(--teal);outline-offset:-1px;border-radius:8px}
.pptabs{margin-bottom:12px}.pptabs button{flex:1;justify-content:center}.pptabs em,.ppevh em{font-style:normal;font-weight:400;color:var(--mu)}
.ppgrid{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:20px}.ppmain{display:flex;flex-direction:column;gap:12px;min-width:0}.ppside{position:relative}.ppev{position:absolute;inset:0;overflow:auto;scrollbar-width:thin}
.pbvid{position:relative;aspect-ratio:16/9;width:100%;max-height:min(56vh,calc(94vh - 372px));border-radius:16px;overflow:hidden;background:#000;color:#fff;cursor:pointer}.ppbox{position:absolute;inset:0}.ppbox>:is(video,ha-hls-player){--video-max-height:none;display:block;width:100%;height:100%;object-fit:contain}
.pbvid .cam-top{position:absolute;top:9px;left:9px;right:9px;pointer-events:none}.ppclock{letter-spacing:.3px;font-size:12px;color:#fbbf24;background:rgba(0,0,0,.62);font-variant-numeric:tabular-nums}.ppclock ha-icon{--mdc-icon-size:14px}.pbvid .camno.none{background:#0b1222}.pbvid .cam-top{z-index:1}
.ppmute{position:absolute;z-index:1;bottom:8px;inset-inline-end:8px;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:rgba(6,10,20,.62);color:#fff}.ppmute ha-icon{--mdc-icon-size:18px}
.pbp .ibtn.ibtn.bare.bare{background:none;border-color:transparent;box-shadow:none}:is(.pptrans,.pbbar) .ibtn.ibtn.go.go{border:0;border-radius:50%;background:var(--teal);color:#04211c;box-shadow:0 4px 14px -4px color-mix(in srgb,var(--teal) 70%,transparent)}.pptrans .ibtn.go ha-icon{--mdc-icon-size:30px}.pbp button:disabled{opacity:.35;cursor:default}
.pptrans{display:flex;align-items:center;justify-content:space-between;margin-top:12px}.pptrans .ibtn{width:44px;height:44px}.pptrans .ibtn.go{width:54px;height:54px}.ppsp{direction:ltr;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}[dir=rtl] .pptrans :is([data-k=prev],[data-k=next]) ha-icon,[dir=rtl] .ppday>button ha-icon{transform:scaleX(-1)}
.ppstage:fullscreen{display:flex;flex-direction:column;background:#000;color:#fff;--tx:#fff;--hi:#fff}.ppstage:fullscreen .pbvid{flex:1;min-height:0;max-height:none;aspect-ratio:auto;border-radius:0}.ppstage:fullscreen .pptrans{margin:0;padding:8px 16px calc(8px + env(safe-area-inset-bottom,0px));justify-content:center;gap:12px}
.ppstage:fullscreen .ppturn{display:flex;flex-direction:column;box-sizing:border-box;width:100%;height:100%}.ppturnb{display:none}
/* full screen on its side: turned by us on a phone held upright, or the phone itself is turned: the buttons beside the picture, which then has the whole height */
@media (orientation:landscape) and (max-height:500px){.ppstage:fullscreen .ppturn{flex-direction:row}.ppstage:fullscreen .pbvid{height:100%}.ppstage:fullscreen .pptrans{flex-direction:column;flex:none;gap:2px;padding:6px 10px}}
@media (orientation:portrait) and (pointer:coarse){.ppstage:fullscreen .ppturnb{display:grid;inset-inline-end:54px}.ppstage.turn:fullscreen .ppturn{flex-direction:row}.ppstage.turn:fullscreen .pbvid{height:100%}.ppstage.turn:fullscreen .pptrans{flex-direction:column;flex:none;gap:2px;padding:6px 10px}.ppstage.turn:fullscreen{container-type:size}.ppstage.turn:fullscreen .ppturn{position:absolute;top:50%;left:50%;width:100vh;width:100cqh;height:100vw;height:100cqw;padding-left:var(--sat);transform:translate(-50%,-50%) rotate(90deg)}}
.ppacts{display:flex;gap:8px}.ppacts button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 14px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);font-size:13px;font-weight:600;white-space:nowrap}.ppacts ha-icon{--mdc-icon-size:18px}:is(.ppacts button.on,.ppe .ibtn.on) ha-icon{color:var(--amber)}.ppe .ibtn.on{background:none;border-color:transparent}
.pplanes{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:5px 10px;align-items:center;margin-top:2px}.pplanes .ln{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;color:var(--mu);max-width:92px;overflow:hidden;white-space:nowrap}.pplanes .ln ha-icon{--mdc-icon-size:15px;flex:none}.ln.p{color:var(--amber)}.ln.c{color:var(--blue)}.ln.a{color:var(--green)}
.ppdaybar .dtrack i{background:var(--mu)}:is(.lane,.dtrack) i.st{opacity:.3}.lane{position:relative;height:21px;border-radius:5px;background:rgba(var(--ink),.045);overflow:hidden}.lane i{position:absolute;top:3px;bottom:3px;min-width:4px;border-radius:3px;background:var(--mu)}:is(.lane,.ppdaybar .dtrack) i.p{background:var(--amber)}:is(.lane,.ppdaybar .dtrack) i.c{background:var(--blue)}:is(.lane,.ppdaybar .dtrack) i.a{background:var(--green)}
.ppticks{display:flex;justify-content:space-between;height:14px;font-size:10px;line-height:14px;color:var(--mu);font-variant-numeric:tabular-nums;white-space:nowrap}.ppover{position:absolute;inset:0;grid-column:2;pointer-events:none}.ppover input{pointer-events:auto}
.pbp input[type=range]{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}.pph{position:absolute;top:14px;bottom:-2px;width:2px;margin-inline-start:-1px;border-radius:2px;background:var(--hi);box-shadow:0 0 0 1px rgba(0,0,0,.25);pointer-events:none}.pph::before{content:"";position:absolute;inset-inline-start:-5px;top:-5px;width:12px;height:12px;border-radius:50%;background:var(--hi)}input:focus-visible+.pph{box-shadow:0 0 0 3px var(--teal)}
.ppnav{display:flex;align-items:center;justify-content:space-between;gap:8px}.ppday{display:flex;align-items:center;min-width:0}.ppday label{position:relative;display:flex;align-items:center;gap:6px;min-height:36px;min-width:0;font-size:13px}.ppday b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ppday label ha-icon{--mdc-icon-size:17px;flex:none}
.ppdaybar{position:relative}.ppdaybar .dtrack{overflow:visible;height:18px;margin-bottom:5px}.ppdaybar u{position:absolute;top:-3px;bottom:-3px;min-width:10px;border:2px solid var(--hi);border-radius:5px;box-sizing:border-box}.ppdaybar:has(input:focus-visible) u{border-color:var(--teal)}.pbp .ppmain>.almore{margin:0}
.ppevh{display:flex;align-items:center;margin-bottom:10px;font-size:14px}.ppchips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.ppchips .fbtn{position:relative;--c:var(--teal);display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:0 12px;border-radius:12px;font-size:12px;text-transform:none;white-space:nowrap}.ppchips .fbtn ha-icon{--mdc-icon-size:16px}.ppchips .seen{color:var(--teal);margin-inline-start:auto}.ppchips .seen ha-icon{color:var(--teal)}
.ppe{display:flex;align-items:center;gap:4px;border-bottom:1px solid var(--line)}.ppe-go{flex:1;min-width:0;display:flex;align-items:center;gap:11px;padding:8px 0;text-align:start}.ppe.on .ppth{outline:2px solid var(--teal);outline-offset:-2px}.ppth{position:relative;flex:none;width:104px;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:var(--panel2)}.ppth img{width:100%;height:100%;object-fit:cover;display:block}.ppth i{position:absolute;inset-inline-end:4px;bottom:4px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(6,10,20,.78)}.ppth i ha-icon{--mdc-icon-size:14px}
.ppe-t{display:flex;flex-direction:column;gap:2px;min-width:0;font-size:12px;color:var(--mu)}.ppe-t b{display:flex;align-items:center;gap:5px;font-size:13.5px;color:var(--hi)}.ppe-t b bdi,.ppe-t>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ppe-t b ha-icon{--mdc-icon-size:16px;color:var(--mu);flex:none}.ppe-t b.p ha-icon{color:var(--amber)}.ppe-t b.c ha-icon{color:var(--blue)}.ppe-t b.a ha-icon{color:var(--green)}.ppe-t u{width:8px;height:8px;border-radius:50%;background:var(--teal);flex:none}.ppe>.ibtn{width:44px;height:44px;flex:none}
:host([look=light]) :is(.pptrans,.pbbar) .ibtn.ibtn.go.go{color:#fff}
:host([look=light]) :is(.ln.p,.ln.c,.ln.a,.ppchips .seen){filter:brightness(.62)}
@media (min-width:900px){.pptabs{display:none}.ppcam ha-icon,.ppcam select{display:none}.pbp:not(:has(.ppcams button)) :is(.ppcam ha-icon,.ppcam select){display:block}}
@media (min-width:1100px){.pptrans{justify-content:flex-start;gap:14px}.ppacts{margin:-61px 0 0;align-self:flex-end}}
@media (max-width:899px){.sheet.pbp{padding:16px}.pbp .ppcams{display:none}.ppgrid{display:block}.ppev{position:static;overflow:visible}.ppevh{display:none}.pbp[data-tab=ev] .ppmain,.pbp[data-tab=rec] .ppside{display:none}.pbvid{max-height:46vh}.ppacts{order:5}.ppacts button{padding:0 6px}}
.dclip{position:relative;flex:none;width:58px;aspect-ratio:16/9;border-radius:8px}button.dclip{padding:0;background:var(--panel2);border:1px solid var(--line);cursor:pointer}.dclip img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:7px}
.dclip i{position:absolute;inset-inline-end:3px;bottom:3px;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(6,10,20,.78)}.dclip i ha-icon{--mdc-icon-size:12px}button.dclip:not(:has(img)) i{inset:0;margin:auto;width:22px;height:22px}button.dclip:not(:has(img)) i ha-icon{--mdc-icon-size:15px}
.dclip.no{display:grid;place-items:center;color:var(--mu);opacity:.6}.dclip.no ha-icon{--mdc-icon-size:16px}.clips .dlog{padding:6px 2px}.clips .dlog-d{min-width:52px}
.cam-bot{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cam-bot b{font-size:13px;margin-right:auto}
.cam-bot span{display:flex;align-items:center;gap:3px;font-size:10.5px;color:#e2e8f0;background:rgba(0,0,0,.45);padding:2px 6px;border-radius:6px}.cam-bot span ha-icon{--mdc-icon-size:12px}.cam-bot small{font-size:inherit;opacity:.85}.cam-bot span[data-act]{cursor:pointer}
.relay{position:relative;display:flex;align-items:center;gap:4px;font-size:11px;font-weight:600;padding:5px 10px;border-radius:8px;background:rgba(45,212,191,.85);color:#0b1222}.relay ha-icon{--mdc-icon-size:14px}
.mplay{display:flex;align-items:center;gap:8px;margin-bottom:10px}.mplay .art{width:52px;height:52px;cursor:pointer}.mplay .npt{cursor:pointer;margin-inline-end:2px}
.art{width:56px;height:56px;border-radius:14px;flex:none;overflow:hidden;display:grid;place-items:center;background:rgba(0,0,0,.3)}.art img{width:100%;height:100%;object-fit:cover}.art ha-icon{--mdc-icon-size:28px;color:#f472b6}
.npt{min-width:0;flex:1;display:flex;flex-direction:column}.npt b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.npt span{font-size:11.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mplay .ibtn{flex:none;width:44px;height:44px;border-radius:50%;background:none;border-color:transparent}.mplay .ibtn.big{width:46px;height:46px;background:linear-gradient(135deg,#ec4899,#8b5cf6)}.mplay .ibtn.big ha-icon{color:#fff}
.eq{display:flex;gap:3px;align-items:flex-end;height:14px;margin-top:5px}.eq i{width:3px;height:3px;border-radius:2px;background:#f472b6}
@keyframes eq{from{height:3px}to{height:14px}}
.mctl{display:flex;justify-content:center;align-items:center;gap:8px;margin-bottom:12px}
.ysh{display:flex;align-items:baseline;gap:8px;margin:14px 0 8px;padding-top:12px;border-top:1px solid var(--line)}.ysh b{flex:1;font-size:13px;font-weight:600}.ysh span{font-size:11.5px;color:var(--mu)}
.yt{display:flex;flex-direction:column;gap:8px}.yt .ysh{margin-bottom:0}
.yrow{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);color:inherit;font:inherit;text-align:start;cursor:pointer;min-height:56px}
.yrow.blocked{border-color:color-mix(in srgb,var(--c) 40%,transparent);background:color-mix(in srgb,var(--c) 6%,transparent)}
.yav{width:34px;height:34px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent)}.yav ha-icon{--mdc-icon-size:18px}
.ymid{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}.ytop{display:flex;align-items:baseline;gap:8px;min-width:0}.ytop b{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ytop em{font-style:normal;font-size:11.5px;color:var(--mu);white-space:nowrap}
.yrow .bar,.ysum .bar{height:4px;border-radius:2px;background:rgba(var(--ink),.08);overflow:hidden}.yrow .bar i,.ysum .bar i{display:block;height:100%;border-radius:2px;background:var(--c)}.yrow.blocked .bar i{background:#64748b}
.yrow .pill,.ysum em .pill{display:inline-flex;align-items:center;gap:3px;flex:none;max-width:45%}.yrow .pill ha-icon,.ysum em ha-icon{--mdc-icon-size:13px}.yrow.blocked .pill{color:#1a0610;background:var(--c);border-color:var(--c)}
.ychev{--mdc-icon-size:16px;color:var(--mu);flex:none}[dir=rtl] .ychev{transform:scaleX(-1)}
.ysum{padding:14px;border-radius:16px;background:var(--panel2);border:1px solid var(--line);margin-bottom:12px;display:flex;flex-direction:column;gap:10px}.ysum>div:first-child{display:flex;align-items:baseline;gap:8px}
.ysum b{font-size:26px;font-weight:700}.ysum span{flex:1;font-size:13px;color:var(--mu)}.ysum em{font-style:normal;font-size:12.5px;font-weight:600;color:var(--c);display:inline-flex;align-items:center;gap:3px}.ysum .bar{height:8px;border-radius:4px}
.yrow.apu{cursor:default}.apu.off{opacity:.68;min-height:0}.apu small{padding:0;margin:0;font-size:11px;color:var(--mu);line-height:1.35}.apu small u{text-decoration:none;color:var(--teal);font-weight:600}.apct{flex:none;min-width:40px;text-align:end;font-size:14px;font-weight:700;color:var(--c)}
.ysec{font-size:12px;font-weight:600;color:var(--mu);margin:4px 2px 8px}
.yseg{display:flex;gap:4px;padding:4px;border-radius:14px;background:rgba(var(--ink),.05);margin-bottom:12px}.yseg button{flex:1;min-height:44px;border:0;border-radius:10px;background:none;color:var(--mu);font:inherit;font-size:12.5px;cursor:pointer}.yseg button.on{background:var(--panel);color:var(--tx);font-weight:600;box-shadow:0 1px 0 rgba(var(--ink),.08) inset}
.mbtns{display:flex;flex-wrap:wrap;gap:8px;margin:0} /* the Media card's own buttons (panels.media.buttons) as chips, under Quick actions */
.mbtns .tile{flex-direction:row;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;min-height:40px}.mbtns .tile ha-icon{--mdc-icon-size:18px}
.sel{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;padding:5px 10px;border-radius:999px;background:rgba(var(--ink),.06);border:1px solid var(--line);color:var(--mu)}.sel b{color:var(--hi)}.sel ha-icon{--mdc-icon-size:15px}
.sel.on{border-color:rgba(52,211,153,.5);background:rgba(52,211,153,.14)}
.mini{display:flex;align-items:center;gap:8px;font-size:12px;padding:6px 4px;cursor:pointer}.mini span{flex:1;color:var(--mu)}.mini ha-icon{--mdc-icon-size:16px;color:var(--mu)}.mini b{font-size:11px;text-transform:capitalize}
.stats3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.stats3 div{display:flex;flex-direction:column;align-items:center;padding:8px 4px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);cursor:pointer;text-align:center}
.stats3 ha-icon{--mdc-icon-size:17px;color:var(--mu)}.stats3 b{font-size:13px}.stats3 span{font-size:10px;color:var(--mu)}
.rings{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.ring{position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer}
.ring svg{width:84px;height:84px;transform:rotate(-90deg);overflow:visible} /* let the glow spill past the SVG box */.rb{fill:none;stroke:rgba(var(--ink),.07);stroke-width:6}.rf{fill:none;stroke-width:6;stroke-linecap:round;transition:stroke-dashoffset 1s;filter:drop-shadow(0 0 4px currentColor)}
.ring b{position:absolute;top:0;left:0;right:0;height:84px;display:flex;align-items:center;justify-content:center;font-size:16px;line-height:1;pointer-events:none}.ring b small{font-size:10px;font-weight:600;color:var(--mu);margin-left:1px} /* number + % centred together */.ring span{font-size:11px;color:var(--mu);margin-top:-2px}
.rings.r4{grid-template-columns:repeat(4,1fr);gap:2px}.r4 .ring svg{width:68px;height:68px}.r4 .ring b{height:68px;font-size:15px}
.stats3.s4{grid-template-columns:repeat(4,1fr)}.s4 div[style] ha-icon{color:#fbbf24}
.vms{display:flex;flex-direction:column;gap:5px;margin-top:10px}
.vm{display:grid;grid-template-columns:20px 1fr 10px 64px 60px;align-items:center;gap:8px;font-size:12px;padding:6px 8px;border-radius:10px;background:var(--panel2);cursor:pointer}
.vm ha-icon{--mdc-icon-size:16px;color:var(--violet)}.vm span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vm.off{opacity:.55}
.vmg{display:flex;align-items:center;justify-content:center;width:28px;height:26px;margin:-4px -4px -4px -6px;cursor:grab;touch-action:none;color:var(--mu)}.vmg ha-icon{color:var(--mu)!important}.vm.drag{outline:2px solid var(--teal);background:color-mix(in srgb,var(--teal) 14%,var(--panel2));cursor:grabbing;position:relative;z-index:1}
.vmmore{display:flex;align-items:center;justify-content:center;gap:4px;padding:7px;border-radius:10px;background:none;border:1px dashed var(--line);color:var(--mu);font:inherit;font-size:12px;cursor:pointer}.vmmore ha-icon{--mdc-icon-size:16px}.vm em{font-style:normal;font-size:10.5px;color:var(--mu);text-align:right}
.devs{display:flex;flex-direction:column;gap:8px}
.dev{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);cursor:pointer}
.dev>ha-icon{color:var(--blue)}
.dn{flex:1;display:flex;flex-direction:column;min-width:0}.dn b{font-size:12.5px}.dn span{font-size:10.5px;color:var(--mu);text-transform:capitalize}
.batt{position:relative;width:40px;height:18px;border-radius:5px;border:2px solid rgba(var(--ink),.3);padding:1px;display:flex;align-items:center;justify-content:center}
.batt::after{content:'';position:absolute;right:-5px;top:4px;width:3px;height:6px;border-radius:0 2px 2px 0;background:rgba(var(--ink),.3)}
.batt i{position:absolute;left:1px;top:1px;bottom:1px;width:calc(var(--b) - 2px);border-radius:2px;background:var(--c)}
.batt ha-icon{--mdc-icon-size:12px;position:relative;color:#fff;filter:drop-shadow(0 0 2px #000)}
.dev em{font-style:normal;font-size:12px;font-weight:600;width:36px;text-align:right}
.valves{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
.valve{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 6px;border-radius:16px;background:var(--panel2);border:1px solid var(--line);transition:.2s}
.valve .drops{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(var(--ink),.05);color:var(--mu)}
.valve b{font-size:12.5px}.valve span{font-size:10.5px;color:var(--mu)}
.valve.on{border-color:rgba(56,189,248,.55);background:linear-gradient(180deg,rgba(56,189,248,.22),transparent)}.valve.on .drops{background:rgba(56,189,248,.25);color:#38bdf8;animation:pulseb 1.6s infinite}
@keyframes pulseb{0%{box-shadow:0 0 0 0 rgba(56,189,248,.6)}100%{box-shadow:0 0 0 14px rgba(56,189,248,0)}}
.sched{display:flex;flex-wrap:wrap;gap:6px}
.nextirr{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:8px;margin-bottom:4px}
.ni{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:14px;cursor:pointer;background:linear-gradient(110deg,rgba(56,189,248,.14),transparent);border:1px solid rgba(56,189,248,.28)}
.ni>ha-icon{color:#38bdf8;--mdc-icon-size:22px}.ni:last-child{background:linear-gradient(110deg,rgba(251,191,36,.12),transparent);border-color:rgba(251,191,36,.28)}.ni:last-child>ha-icon{color:var(--amber)}
.ni div{display:flex;flex-direction:column;min-width:0}.ni span{font-size:10.5px;color:var(--mu)}.ni b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ni em{font-style:normal;font-size:10.5px;color:var(--mu)}
.foot{position:relative;text-align:center;font-size:10.5px;color:rgba(139,151,178,.5);padding:16px 0 4px}

/* responsive */
@container app (max-width:1180px){
  .home-grid{grid-template-columns:minmax(0,1fr)}
  .home-grid>.col{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))}
  .tgrid.sec,.tgrid.wide1{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:860px){ .app{padding:calc(14px + var(--bar,0px)) 12px 8px} .sheet-bg{align-items:flex-end}.sheet{width:100%;max-width:none;border-radius:22px 22px 0 0;max-height:75vh}.sheet.pbp{width:100%;max-height:calc(97vh - var(--sat,0px))} }
@container app (max-width:820px){
  .tgrid{gap:14px}.home-grid{gap:14px}
  .tb{padding:9px 12px;font-size:12px}
  .viewport{height:max(360px,60vh)}
  .tools .ibtn{width:32px;height:32px}
  .top{gap:12px;margin-bottom:14px}
  .clock{gap:4px 10px}.clock #time{font-size:36px;letter-spacing:-1.5px}.clock .date{font-size:13px}
  .greet{font-size:13px;padding-right:96px}
  /* header chips: one swipeable row, edge to edge */
  .hdr-right{width:calc(100% + 24px);margin:0 -12px;padding:2px 12px;flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-padding:0 12px}
  .hdr-right::-webkit-scrollbar{display:none}
  .chip{height:38px;flex:none;font-size:12.5px;padding:0 12px 0 6px;padding-inline:6px 12px;gap:7px}.chip>ha-icon{width:26px;height:26px;--mdc-icon-size:15px}
  .chip.big{padding:0 13px 0 6px;padding-inline:6px 13px}.chip.big b{font-size:13.5px}.chip.big span{font-size:10px}
  /* avatars: top-right corner of the header */
  .hdr-right .persons{position:absolute;top:0;right:0;margin:0}
  [dir=rtl] .hdr-right .persons{right:auto;left:0}[dir=rtl] .greet{padding-right:0;padding-left:96px} /* right to left: the avatars go to the left, clear of the clock */.person{width:38px;height:38px}
  .drawer{top:auto;left:8px;right:8px;bottom:8px;width:auto;max-width:none;max-height:calc(100% - 16px);transform:translateY(calc(100% + 20px))}
  [dir=rtl] .drawer{left:8px;right:8px;transform:translateY(calc(100% + 20px))} /* right to left: full width too, not shrunk to its content */
  /* phones (room_backdrop, on by default): the 3D view behind the open room panel is dimmed and blurred, and a tap on it
     closes the panel; off: no backdrop, a tap on another room switches to it */
  .rback{display:block;position:absolute;inset:0;z-index:4;border-radius:inherit;background:rgba(2,6,23,.4);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}
  .viewport:has(.drawer.open) .rback{opacity:1;visibility:visible}
}
/* phones (under 600 px): smaller room labels in the 3D view (no humidity, rooms without readings left out), the view modes
   as icons, cameras stacked full width. Tablets in portrait (600–820 px, an iPad's 744–834) keep the PC's names, full
   labels and two cameras a row: they have the room */
@container app (max-width:599px){
  .lbl{font-size:10px;padding:3px 7px;gap:4px;border-radius:9px}.lbl .h{display:none}.lbl ha-icon{--mdc-icon-size:12px}
  .lbl.nodata:not(.keep):not(.sel){display:none!important}
  .seg button span{display:none}
  .camgrid{grid-template-columns:1fr;gap:10px}
  .pbbar{grid-template-columns:auto minmax(0,1fr) auto auto;gap:4px 6px}.pbbar .rpt{justify-self:start;max-width:100%}.pbbar .rpt b::after{content:none}.pbtrk{grid-area:2/1/3/-1;margin:0 4px 2px}
}
/* phones and tablets: small controls get a finger-sized touch area (about 44 px) around them, and look the same */
@media (pointer:coarse){
  .seg button,.tools .ibtn{position:relative}
  .seg button::after{content:'';position:absolute;inset:-7px 0}
  .tools .ibtn::after{content:'';position:absolute;inset:-6px -3px}
  /* sliders: the bar is still drawn 6 px tall, but a finger 6 px above or below it lands on it too (transparent borders,
     same space in the layout) */
  .sl,[dir=rtl] .sl{height:18px;margin-block:-4px;border-block:6px solid transparent;background-clip:padding-box;border-radius:3px/9px} /* -4: the browser's own 2 px margin, kept */
}

/* Sweet Home 3D: the 3D view alone, sized by the dashboard (sections grid) or by the height option */
.app.solo{min-height:0;padding:0;background:none;display:flex;flex-direction:column}
.app.solo>.aurora,.app.solo>.top,.app.solo>.tabs,.app.solo>.foot,.app.solo .home-grid>.col{display:none}
.app.solo main,.app.solo .tab.on{flex:1;display:flex;flex-direction:column;min-height:0}
.app.solo>.safety{position:static;flex:none;margin:10px 10px 0}
.app.solo .home-grid{flex:1;display:flex;flex-direction:column;align-items:stretch;min-height:0}
.app.solo .stage{flex:1;min-height:0;padding:10px;box-sizing:border-box}
.app.solo .stage-top{margin-bottom:8px;gap:8px}
.app.solo .viewport{flex:none;height:var(--solo-h,420px)}
:host([solo][layout=grid]),:host([solo][layout=grid]) .app.solo{height:100%}
:host([solo][layout=grid]) .app.solo .viewport{flex:1 1 auto;height:auto;min-height:120px}
/* Sweet Home 3D sits among other cards, so it follows the dashboard theme like they do. It is drawn inside a real
   ha-card: the theme's card background, corners, border and shadow apply (and card-mod theme rules such as
   card-mod-card: ha-card {...}). Its text, dividers and buttons take the theme's colors; the 3D picture stays dark (like
   a camera image), with its own colors for the labels on it. Without a theme (or before ha-card is loaded) it falls back
   to the card's own dark look. */
.sh-card{display:block;box-sizing:border-box;min-width:0}
:host([layout=grid]) .sh-card{height:100%}
:where(ha-card.sh-card:not(:defined)){background:var(--ha-card-background,var(--card-background-color,#111827));border-radius:var(--ha-card-border-radius,12px);border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--divider-color,rgba(var(--ink),.08)));box-shadow:var(--ha-card-box-shadow,none);color:var(--primary-text-color,#e7ecf6)}
.app.solo{--tx:var(--primary-text-color,#e7ecf6);--mu:var(--secondary-text-color,#8b97b2);--line:var(--divider-color,rgba(var(--ink),.08));--panel2:color-mix(in srgb,var(--tx) 6%,transparent);color:var(--tx);font-family:var(--ha-font-family-body,var(--paper-font-body1_-_font-family,Inter,'Segoe UI',Roboto,system-ui,sans-serif))}
.app.solo .stage{background:none;border:0;border-radius:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none}
.app.solo .seg{background:color-mix(in srgb,var(--tx) 6%,transparent)}
.app.solo .seg button.on{background:color-mix(in srgb,var(--tx) 12%,transparent);color:var(--tx);box-shadow:none}
@media (hover:hover){.app.solo .ibtn:hover{background:color-mix(in srgb,var(--tx) 10%,transparent)}}
.app.solo .viewport{--tx:#e7ecf6;--mu:#8b97b2;--line:rgba(var(--ink),.08);--panel2:rgba(var(--ink),.04);color:var(--tx);border-color:var(--divider-color,rgba(var(--ink),.08));border-radius:max(4px,calc(var(--ha-card-border-radius,12px) - 4px))}
/* the room pop-up: the theme's card surface and text colors */
.rpop{--tx:var(--primary-text-color,#e7ecf6);--mu:var(--secondary-text-color,#8b97b2);--line:var(--divider-color,rgba(var(--ink),.12));--panel2:color-mix(in srgb,var(--tx) 6%,transparent)}
.rpop .dh{background:var(--ha-card-background,var(--card-background-color,#0f172a))}
.rpop .drawer.open{border-color:var(--divider-color,rgba(var(--ink),.12));color:var(--tx)}
/* Home Lab: one chip per Proxmox node when there are several */
.labnodes{display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 12px}
.labnodes button{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;font-size:12px;font-weight:600;color:var(--mu);background:var(--panel2);border:1px solid var(--line)}
.labnodes button ha-icon{--mdc-icon-size:15px}
.labnodes button.on{color:var(--teal);border-color:color-mix(in srgb,var(--teal) 50%,transparent);background:color-mix(in srgb,var(--teal) 14%,transparent)}
/* right to left: arrows and chevrons that mean back / forward point the other way */
[dir=rtl] :is(ha-icon[icon="mdi:chevron-left"],ha-icon[icon="mdi:chevron-right"],ha-icon[icon="mdi:arrow-left"],ha-icon[icon="mdi:arrow-right"],ha-icon[icon="mdi:arrow-right-thin"],ha-icon[icon="mdi:arrow-left-thin"]){transform:scaleX(-1)}
.rpop{position:fixed;inset:0;z-index:59;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.55);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);overscroll-behavior:contain;font-family:'Inter',system-ui,sans-serif;color:var(--tx)}
.rpop.open{display:flex;animation:shbg .2s ease-out}
.rpop .drawer,.rpop .drawer.open,[dir=rtl].rpop .drawer{position:relative;inset:auto;top:auto;right:auto;bottom:auto;left:auto;width:min(420px,calc(100% - 32px));max-width:none;max-height:min(80vh,720px);transform:none;background:var(--ha-card-background,var(--card-background-color,#0f172a));border-radius:var(--ha-dialog-border-radius,22px);box-shadow:0 30px 80px -20px rgba(0,0,0,.8);animation:pop .22s cubic-bezier(.2,.8,.2,1)}
@media (max-width:860px){.rpop{align-items:flex-end}.rpop .drawer,.rpop .drawer.open,[dir=rtl].rpop .drawer{width:100%;max-height:80vh;border-radius:22px 22px 0 0}}
/* Light look (appearance: light, or auto with a light Home Assistant theme). The overlays (--ink), surfaces (--s1..3)
   and accents switch to light-background values; the 3D view and the room panel over it keep the dark ones. */
:host([look=light]){--bg:#eef2f7;--panel:rgba(255,255,255,.82);--panel2:rgba(15,23,42,.035);--line:rgba(15,23,42,.1);--tx:#0f172a;--mu:#5b6478;--ink:15,23,42;--s1:255,255,255;--s2:255,255,255;--s3:255,255,255;--hi:#0f172a;--sheet:#ffffff;--teal:#0d9488;--amber:#b45309;--rose:#e11d48;--violet:#7c3aed;--blue:#2563eb;--green:#059669}
:host([look=light]) .app:not(.solo),:host([look=light]) .sbpage{background:radial-gradient(1200px 700px at 15% -10%,#dbeafe 0%,transparent 60%),radial-gradient(900px 600px at 100% 10%,#ede9fe 0%,transparent 55%),radial-gradient(900px 700px at 50% 120%,#ccfbf1 0%,transparent 60%),var(--bg)}
:host([look=light]) .aurora{opacity:.12}
:host([look=light]) .card{box-shadow:0 10px 30px -18px rgba(15,23,42,.35),inset 0 1px 0 rgba(255,255,255,.6)}
:host([look=light]) .viewport,:host([look=light]) .cam{--ink:255,255,255;--s1:8,12,24;--s2:10,15,30;--s3:13,19,36;--hi:#fff;--tx:#e7ecf6;--mu:#8b97b2;--line:rgba(255,255,255,.08);--panel2:rgba(255,255,255,.04);--teal:#2dd4bf;--amber:#fbbf24;--rose:#fb7185;--violet:#a78bfa;--blue:#60a5fa;--green:#34d399;color:var(--tx)}
:host([look=light]) .viewport .drawer{--ink:15,23,42;--s1:255,255,255;--s2:255,255,255;--s3:255,255,255;--hi:#0f172a;--tx:#0f172a;--mu:#5b6478;--line:rgba(15,23,42,.1);--panel2:rgba(15,23,42,.04);--teal:#0d9488;--amber:#b45309;--rose:#e11d48;--violet:#7c3aed;--blue:#2563eb;--green:#059669;color:var(--tx);background:rgba(255,255,255,.96);border-color:rgba(15,23,42,.08);box-shadow:0 20px 50px -20px rgba(15,23,42,.5)}
:host([look=light]) .viewport .drawer .dh{background:rgba(255,255,255,.96)}:host([look=light]) .viewport .drawer .dstats b{filter:brightness(.72) saturate(1.3)} /* light look: a white room panel */
/* pale text colors chosen for the dark look: darker shades of the same colors on a light background */
:host([look=light]) .seg{background:rgba(15,23,42,.06);border-color:rgba(15,23,42,.08)}
:host([look=light]) .seg button{color:var(--mu)}
:host([look=light]) .seg button.on,:host([look=light]) .app.solo .seg button.on{background:var(--card-background-color,#fff);color:var(--tx);box-shadow:0 1px 3px rgba(15,23,42,.18),0 0 0 1px rgba(15,23,42,.04)}
:host([look=light]) .art{background:rgba(15,23,42,.06)}
/* the water tank's label: white on the water, dark on the empty glass above it (light look) */
:host([look=light]) .tank-lbl.wet{color:#fff;text-shadow:0 1px 6px rgba(8,47,73,.45)}:host([look=light]) .tank-lbl.wet span{color:#e0f2fe}
:host([look=light]) .tank-lbl.dry{color:var(--tx);text-shadow:none}:host([look=light]) .tank-lbl.dry span{color:var(--mu)}
:host([look=light]) .pill{color:color-mix(in srgb,var(--c,#64748b) 65%,#0f172a)}
:host([look=light]) .clock #time{background:linear-gradient(120deg,#0f172a 30%,#4f46e5 70%,#0d9488);-webkit-background-clip:text;background-clip:text}
:host([look=light]) :is(.jfi em,.mlib div.go span,.jfshowh em){color:#6d28d9}:host([look=light]) .n-dev ha-icon{color:#7c3aed}
:host([look=light]) :is(.mqr b,.wxhc em,.wxd em,.ehbal.imp .ehbal-t b,.ehdh i.blue){color:#1d4ed8}
:host([look=light]) :is(.mupt span,.ehspin,.mupov,.wte p,.mupchips span){color:var(--mu)}
:host([look=light]) :is(.wxhc ha-icon,.wxd>ha-icon,.wxnow.cloud .wxbig,.wxnow.snow .wxbig){color:#64748b}
:host([look=light]) :is(.mlib .warn b,.wtei b){color:#b45309}
:host([look=light]) :is(.upgo,.wrow .ubtn,.wrow .ubtn ha-icon,.pwgo,.ehnow){color:#0f766e}
:host([look=light]) :is(.alsec i,.wrow .rbtn,.swr .rbtn,.wrow .rbtn ha-icon,.swr .rbtn ha-icon){color:#be123c}
/* Zigbee (System tab): Summary, Device list, the Zigbee sheet; weak-signal rows in amber */
.mrow.zbw{border-color:rgba(251,191,36,.45);background:rgba(251,191,36,.09)}.mrow.zbw ha-icon,.mrow.zbw b{color:var(--amber)}
.zbhint{display:flex;gap:8px;align-items:flex-start;padding:9px 11px;margin-bottom:10px;border-radius:12px;font-size:11.5px;line-height:1.45;background:rgba(96,165,250,.1);border:1px solid rgba(96,165,250,.35)}
.zbhint ha-icon{--mdc-icon-size:16px;color:var(--blue);flex:none}
.zbfacts{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}
.zbfact{min-width:0;padding:9px 11px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);text-align:start;cursor:pointer}
.zbfact small{display:block;font-size:10px;color:var(--mu);text-transform:uppercase;letter-spacing:.8px}
.zbfact b{display:block;margin-top:3px;font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zbfact b i{font-style:normal;font-weight:400;color:var(--mu)}
.zbgo{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:11px 14px;border-radius:12px;font-weight:600;color:var(--teal);background:rgba(45,212,191,.12);border:1px solid rgba(45,212,191,.42)}
.zbgo span{font-size:11.5px;font-weight:500;color:var(--mu)}
.zbrow .zbr{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px;min-width:96px;max-width:48%} /* grows for “Router offline · 3 h” */
.zbrow .zbr b{white-space:nowrap;font-variant-numeric:tabular-nums}
.zbbar{display:block;width:100%;height:4px;border-radius:2px;background:rgba(var(--ink),.08);overflow:hidden}.zbbar i{display:block;height:100%;border-radius:2px}
.zbitem.on>.zbrow{margin-bottom:0;border-bottom-left-radius:0;border-bottom-right-radius:0}
.zbdet{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px;padding:10px 12px 12px;margin-bottom:6px;border:1px solid var(--line);border-top:0;border-radius:0 0 12px 12px;background:var(--panel2)}
.zbdet small{display:block;font-size:10px;color:var(--mu);text-transform:uppercase;letter-spacing:.8px}.zbdet b{display:block;margin-top:2px;font-size:12px;font-weight:600;overflow-wrap:anywhere}.zbdet b i{font-style:normal;font-weight:400;color:var(--mu)}
.zbdet .zbwide{grid-column:span 2}
.zbacts{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.zbacts .rbtn{display:flex;align-items:center;gap:5px;padding:6px 10px;border-radius:9px;font-size:11.5px;font-weight:600;background:rgba(var(--ink),.06);border:1px solid var(--line)}.zbacts .rbtn ha-icon{--mdc-icon-size:15px}
.zbacts .ubtn{color:var(--teal);background:rgba(45,212,191,.12);border-color:rgba(45,212,191,.42)}
.zbsels{display:flex;flex-wrap:wrap;gap:6px;margin:-2px 0 10px}
.zbsels select{font:inherit;font-size:12px;color:var(--tx);padding:6px 10px;border-radius:10px;background:var(--panel2);border:1px solid var(--line)}.zbsels option{background:var(--sheet);color:var(--tx)}
@media (max-width:480px){.zbdet{grid-template-columns:repeat(2,minmax(0,1fr))}.zbrow .zbr{min-width:84px}}
:host([look=light]) :is(.mrow.zbw ha-icon,.mrow.zbw b){color:#b45309}
:host([look=light]) :is(.zbgo,.zbacts .ubtn){color:#0f766e}
.tgrid>.zbmapc{grid-column:1/-1}
.zbseg{margin-bottom:10px;width:max-content;max-width:100%}.zbmbar .zbseg{margin:0}
.zbmbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}.zbsp{flex:1}
.zbchip{padding:6px 11px;border-radius:999px;font-size:12px;font-weight:600;color:var(--mu);background:var(--panel2);border:1px solid var(--line)}.zbchip.on{color:var(--teal);border-color:rgba(45,212,191,.5);background:rgba(45,212,191,.12)}
.zbscan{display:flex;align-items:center;gap:5px;padding:7px 11px;border-radius:10px;font-size:12px;font-weight:600;color:var(--teal);background:rgba(45,212,191,.12);border:1px solid rgba(45,212,191,.42)}.zbscan ha-icon{--mdc-icon-size:16px}.zbscan[disabled]{opacity:.7}.zbscan .spin{animation:spin 1s linear infinite}
.zbmap{position:relative;border-radius:16px;background:var(--panel2);border:1px solid var(--line);overflow:hidden}
.zbmap svg{display:block;width:100%;max-width:760px;height:auto;max-height:640px;margin:0 auto}
.zbscanbar{position:absolute;left:0;top:0;height:3px;width:35%;background:var(--teal);animation:zbscan 1.4s ease-in-out infinite alternate}@keyframes zbscan{from{left:0}to{left:65%}}
.zbn{cursor:pointer}.zbn:focus{outline:none}.zbn:focus .zbc{stroke:var(--teal);stroke-width:3}
.zbl{font-size:10.5px;fill:var(--tx);paint-order:stroke;stroke:var(--sheet);stroke-width:3px;stroke-linejoin:round;pointer-events:none}
.zbmap svg.dim .zbn:not(.hl),.zbmap svg.dim .zbl:not(.hl){opacity:.3}.zbmap svg.dim .zblk:not(.hl){opacity:.12}
.zbarea rect{fill:rgba(var(--ink),.025);stroke:rgba(var(--ink),.1)}.zbarea text{font-size:10px;fill:var(--mu);text-transform:uppercase;letter-spacing:1px}
.zbleg{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:8px 0;font-size:11px;color:var(--mu)}.zbleg span{display:inline-flex;align-items:center;gap:5px}
.zbleg i{display:inline-block;width:14px;height:3px;border-radius:2px}.zbleg u{display:inline-block;width:9px;height:9px;border-radius:50%}
.zbroute{display:flex;flex-direction:column;gap:4px;align-items:flex-start;padding:11px 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);font-size:12px}
.zbroute>span{color:var(--mu);line-height:1.45}.zbroute .rbtn{display:flex;align-items:center;gap:5px;margin-top:6px;padding:6px 10px;border-radius:9px;font-size:11.5px;font-weight:600;color:var(--teal);background:rgba(45,212,191,.12);border:1px solid rgba(45,212,191,.42)}.zbroute .rbtn ha-icon{--mdc-icon-size:15px}
.zbhops{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:4px}.zbhop{padding:3px 9px;border-radius:999px;background:rgba(var(--ink),.06);border:1px solid var(--line);font-weight:600}.zbhops em{font-style:normal;font-size:10.5px;font-weight:700}
:host([look=light]) :is(.zbchip.on,.zbscan,.zbroute .rbtn){color:#0f766e}
/* Zigbee mode on the 3D view: a dot per device (routers bigger, the coordinator teal), problems named */
.zbd{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;width:10px;height:10px;border-radius:50%;background:#60a5fa;border:2px solid rgba(var(--s1),.85);box-shadow:0 2px 8px rgba(0,0,0,.5);will-change:transform}
.zbd::before{content:'';position:absolute;inset:-12px;border-radius:50%}
.zbd.ro{width:14px;height:14px;background:#a78bfa}.zbd.co{width:20px;height:20px;background:#2dd4bf;box-shadow:0 0 0 4px rgba(45,212,191,.25),0 2px 8px rgba(0,0,0,.5)}
.zbd.weak{background:#fbbf24;box-shadow:0 0 10px -1px #fbbf24}.zbd.off{background:#f43f5e;animation:zbpulse 1.4s ease-in-out infinite}
@keyframes zbpulse{50%{box-shadow:0 0 0 7px rgba(244,63,94,.25)}}
@media (prefers-reduced-motion:reduce){.zbd.off{animation:none}}
.zbd span{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:4px;white-space:nowrap;font-size:10.5px;font-weight:600;padding:2px 6px;border-radius:6px;background:rgba(var(--s1),.85);color:var(--tx);pointer-events:none}
.zbd.off span{color:#fecdd3}.zbd.weak span{color:#fde68a}
.dot.rose{background:var(--rose);box-shadow:0 0 6px var(--rose)}
:host([look=light]) .zbd span{background:rgba(255,255,255,.92)}:host([look=light]) .zbd.off span{color:#be123c}:host([look=light]) .zbd.weak span{color:#b45309}
/* the 3D view's mode buttons: hidden with one mode or none (Look → Modes on the 3D view) */
#modeSeg[hidden],.legend[hidden]{display:none}
/* a wide sheet (Zigbee: the device list and the network map): bigger on desktops and tablets */
.sheet.wide{width:min(920px,calc(100% - 48px));max-height:88vh;padding:18px 20px}
.sheet.wide .zbmap svg{max-width:none;max-height:64vh}
@media (max-width:860px){.sheet.wide{width:100%;max-height:92vh}}

/* the tab bar's labels (\`tab_labels\`): icons: never; auto: not on phones; stacked: a small label under the icon on
   phones. Without labels, or stacked, the tabs share the bar's width (no scrolling, every badge in view) */
:host([tablabels=icons]) .tb .tl{display:none}
:host([tablabels=icons]) .tb{flex:1 1 0;justify-content:center;min-height:44px;padding:10px 4px}
@container app (max-width:760px){
  :host([tablabels=auto]) .tb .tl{display:none}
  :host([tablabels=auto]) .tb{flex:1 1 0;justify-content:center;min-height:44px;padding:10px 4px}
  :host([tablabels=stacked]) .tb{flex:1 1 0;flex-direction:column;justify-content:center;gap:4px;min-width:0;min-height:52px;padding:8px 2px 6px;font-size:10px;font-weight:600}
  :host([tablabels=stacked]) .tb .tl{max-width:100%;overflow:hidden;text-overflow:ellipsis}
  :host([tablabels=stacked][tabbadge=bottom]) .tb{gap:8px}:host([tablabels=stacked][tabbadge=bottom]) .tb .bd{bottom:-6px} /* a counter under the icon clears the label below it */
  :host([tablabels=auto]) .tabs,:host([tablabels=stacked]) .tabs{gap:2px;padding:5px}
}
:host([tablabels=icons]) .tabs{gap:2px}

/* ---------- Car tab (panels/car.js) ---------- */
.tgrid.carg{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr)}.carg #vehicle{grid-row:span 2}
@media (max-width:900px){.tgrid.carg{grid-template-columns:minmax(0,1fr)}.carg #vehicle{grid-row:auto}}
.vbrand{font-size:11px;font-weight:700;letter-spacing:2.4px;text-transform:uppercase;color:var(--teal)}
.vname{margin:4px 0 2px;font-size:28px;font-weight:800;letter-spacing:-.3px;line-height:1.1}
.vsub,.vsub2{font-size:13px;color:var(--mu)}.vsub2{margin:-8px 0 12px}
.vchips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
.vchip{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);font-size:13px;color:var(--mu)}
.vchip ha-icon{--mdc-icon-size:17px;color:var(--mu)}.vchip b{color:var(--tx);font-weight:700}
.vchip.ok b{color:var(--green)}.vchip.warn b{color:var(--amber)}.vchip.on{border-color:color-mix(in srgb,var(--teal) 55%,transparent);background:color-mix(in srgb,var(--teal) 12%,transparent)}.vchip.on b,.vchip.on ha-icon{color:var(--teal)}
.vstage{display:grid;grid-template-columns:1fr minmax(150px,1.25fr) 1fr;align-items:stretch;gap:6px;margin:10px 0 6px}
.vcol{display:flex;flex-direction:column;justify-content:space-between;align-items:center;gap:20px;padding:12px 0}
.vstat{display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;min-width:0;max-width:100%}
.vstat ha-icon{--mdc-icon-size:30px;color:var(--mu)}.vstat b{font-size:21px;font-weight:700;line-height:1.15;overflow-wrap:anywhere}
.vstat em{font-style:normal;font-size:10.5px;letter-spacing:1.6px;text-transform:uppercase;color:var(--mu)}
.vstat.ok ha-icon,.vstat.ok b{color:var(--green)}.vstat.warn ha-icon,.vstat.warn b{color:var(--amber)}.vstat.loc ha-icon{color:var(--violet)}.vstat.temp ha-icon{color:var(--amber)}
.vcar{position:relative;display:grid;place-items:center;min-height:250px;cursor:default}
.vcar .cartop{width:100%;max-height:420px;filter:drop-shadow(0 18px 24px rgba(0,0,0,.45))}
.vcar::before{content:"";position:absolute;inset:12% 6%;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--blue) 18%,transparent),transparent);pointer-events:none}
.vcar .vimg{width:100%;max-height:420px;object-fit:contain}
.cartop .hl{fill:none;stroke:#eaf6ff;stroke-width:3;stroke-linecap:round;filter:drop-shadow(0 0 2px rgba(200,230,255,.8))}
.cartop .tl{fill:none;stroke:#ef4444;stroke-width:3.2;stroke-linecap:round;filter:drop-shadow(0 0 3px #ef4444)}
.cartop.flash .lights{animation:vflash .5s steps(2,start) 5}@keyframes vflash{50%{opacity:.15}}
.cartop.flash .hl{stroke:#fff7c2;stroke-width:5;filter:drop-shadow(0 0 8px #fde68a)}.cartop.flash .tl{stroke:#f59e0b;filter:drop-shadow(0 0 8px #f59e0b)}
.cartop .cport{fill:var(--green);filter:drop-shadow(0 0 6px var(--green));animation:pendp 1.4s ease-in-out infinite}
.cartop .opens path{animation:pendp 1.6s ease-in-out infinite}
.vtire{position:absolute;padding:3px 8px;border-radius:9px;font-size:12.5px;font-weight:700;background:rgba(6,10,20,.82);border:1px solid var(--line);color:#e7ecf6;font-variant-numeric:tabular-nums}
.vtire.fl{top:20%;left:-2px}.vtire.fr{top:20%;right:-2px}.vtire.rl{bottom:20%;left:-2px}.vtire.rr{bottom:20%;right:-2px}
.vtire.low{color:#1f1300;background:var(--amber);border-color:var(--amber)}
.vlock{position:absolute;top:50%;left:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;display:grid;place-items:center;background:rgba(6,10,20,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:2px solid var(--line)}
.vlock ha-icon{--mdc-icon-size:28px}.vlock.ok{border-color:color-mix(in srgb,var(--green) 70%,transparent);box-shadow:0 0 18px -4px var(--green)}.vlock.ok ha-icon{color:var(--green)}
.vlock.warn{border-color:var(--amber);box-shadow:0 0 18px -4px var(--amber)}.vlock.warn ha-icon{color:var(--amber)}
.vbat{display:flex;align-items:center;gap:14px;margin:10px 0 14px;cursor:pointer}
.vbat>b{font-size:44px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums}.vbat>b small{font-size:16px;color:var(--mu);margin-inline-start:2px;font-weight:600}
.vbat .segs{flex:1;display:flex;gap:3px;min-width:0}.vbat .segs i{flex:1;height:18px;border-radius:4px;background:rgba(var(--ink),.07)}.vbat .segs i.on{background:var(--bc);box-shadow:0 0 6px -1px var(--bc)}
.vbat.charging .segs i.on:last-of-type{animation:pendp 1.2s ease-in-out infinite}
.vbat>ha-icon{--mdc-icon-size:22px;color:var(--bc);flex:none}.vbat.fuel.small{margin:-4px 0 12px;gap:10px}.vbat.small>b{font-size:20px}.vbat.small>b small{font-size:12px}.vbat.small .segs i{height:9px;border-radius:3px}.vbat.small .vrng b{font-size:15px}
.vhealth{margin:0 0 14px}.vhealth .vchip{height:32px;font-size:12.5px}.vchip.on b{color:var(--teal)}
.cctl{display:flex;flex-direction:column;gap:8px;margin-top:4px}
.cbtn{display:flex;align-items:center;justify-content:center;gap:8px;height:42px;border-radius:14px;background:color-mix(in srgb,var(--green) 14%,transparent);border:1px solid color-mix(in srgb,var(--green) 45%,transparent);color:var(--green);font-weight:700;font-size:14px}
.cbtn ha-icon{--mdc-icon-size:18px}.cbtn.stop{background:color-mix(in srgb,#f43f5e 12%,transparent);border-color:color-mix(in srgb,#f43f5e 45%,transparent);color:#f43f5e}
.cnum{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line)}
.cnum ha-icon{--mdc-icon-size:18px;color:var(--mu);flex:none}.cnum>span{font-size:12.5px;color:var(--mu);white-space:nowrap}.cnum input{flex:1;min-width:60px}.cnum em,.cnum b{font-style:normal;font-size:13px;font-weight:700;min-width:44px;text-align:end;white-space:nowrap}.cnum b{margin-inline-start:auto}
.vrng{display:flex;flex-direction:column;align-items:flex-end;flex:none}.vrng span{font-size:12px;color:var(--mu)}.vrng b{font-size:21px;font-weight:700;white-space:nowrap}
.vacts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.vact{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 6px 12px;border-radius:18px;background:var(--panel2);border:1px solid var(--line);font-size:12.5px;font-weight:600;text-align:center;transition:background .2s,border-color .2s,transform .1s}
.vact ha-icon{--mdc-icon-size:22px;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(var(--ink),.07)}
.vact span{line-height:1.2;overflow-wrap:anywhere}.vact.dim{opacity:.45}.vact:active{transform:scale(.97)}
.vact.on{border-color:color-mix(in srgb,var(--teal) 55%,transparent);background:color-mix(in srgb,var(--teal) 13%,transparent)}.vact.on ha-icon{color:var(--teal)}
.vact.warn ha-icon{color:var(--amber)}
.vact.confirm{border-color:var(--amber)}
.vfoot{display:flex;justify-content:space-between;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid var(--line);font-size:13px;color:var(--mu)}
.vfoot .on{color:var(--green)}.vfoot .warn{color:var(--amber)}
.vcabin{position:relative;border-radius:18px;overflow:hidden;background:#0b0d11;border:1px solid var(--line);margin-bottom:6px}
.vcabin .cabin{display:block;width:100%;height:auto}.vcabin .vimg{display:block;width:100%;max-height:300px;object-fit:cover}
.vcap{position:absolute;left:12px;bottom:10px;padding:5px 11px;border-radius:999px;font-size:12.5px;background:rgba(6,10,20,.75);color:#e7ecf6;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);max-width:calc(100% - 24px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
[dir=rtl] .vcap{left:auto;right:12px}
.cabin .air path{fill:none;stroke-width:3;stroke-linecap:round;opacity:0;animation:vair 1.5s ease-out infinite}.cabin .air.cool path{stroke:#38bdf8}.cabin .air.heat path{stroke:#fb923c}
@keyframes vair{0%{opacity:0}40%{opacity:.7}100%{opacity:0}}
.cabin .wheel.on ellipse:first-child{filter:drop-shadow(0 0 5px #fb923c)}
.vtgt{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:18px;background:var(--panel2);border:1px solid var(--line);margin-bottom:10px}
.vtl{flex:1;display:flex;align-items:center;gap:12px;text-align:start;min-width:0}.vtl ha-icon{--mdc-icon-size:26px;color:var(--teal)}
.vtl span{display:flex;flex-direction:column;min-width:0}.vtl b{font-size:15px}.vtl em{font-style:normal;font-size:12.5px;color:var(--mu)}
.vtv{font-size:30px;font-weight:700;min-width:84px;text-align:center;font-variant-numeric:tabular-nums}
.ibtn.round{width:48px;height:48px;border-radius:50%}
.vcts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.vct{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:var(--panel2);border:1px solid var(--line);text-align:start;min-width:0;transition:background .2s,border-color .2s}
.vct ha-icon{--mdc-icon-size:24px;color:var(--teal);flex:none}.vct span{display:flex;flex-direction:column;min-width:0}.vct b{font-size:14.5px}.vct em{font-style:normal;font-size:12px;color:var(--mu)}
.vct.on{border-color:color-mix(in srgb,var(--amber) 55%,transparent);background:color-mix(in srgb,var(--amber) 12%,transparent)}.vct.on ha-icon{color:var(--amber)}.vct.dim{opacity:.45}
.vsgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.vsg{padding:12px;border-radius:18px;background:var(--panel2);border:1px solid var(--line);text-align:center}
.vsg>span{display:block;font-size:13px;font-weight:600;color:var(--mu);margin-bottom:10px}.vsg>div{display:flex;gap:8px;justify-content:center}
.vseat{flex:1;max-width:96px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px 10px;border-radius:16px;background:rgba(var(--ink),.04);border:1px solid var(--line);transition:background .2s,border-color .2s}
.vseat ha-icon{--mdc-icon-size:26px;color:var(--mu)}.vseat b{font-size:13px}
.vseat .dots{display:flex;gap:4px}.vseat .dots u{width:12px;height:4px;border-radius:2px;background:rgba(var(--ink),.15)}
.vseat.heat{border-color:color-mix(in srgb,#fb923c 60%,transparent);background:color-mix(in srgb,#fb923c 14%,transparent)}.vseat.heat ha-icon,.vseat.heat b{color:#fb923c}.vseat.heat .dots u.on{background:#fb923c}
.vseat.cool{border-color:color-mix(in srgb,#38bdf8 60%,transparent);background:color-mix(in srgb,#38bdf8 14%,transparent)}.vseat.cool ha-icon,.vseat.cool b{color:#38bdf8}.vseat.cool .dots u.on{background:#38bdf8}
.vtrip{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:10px;margin-bottom:12px}
.vtrip div{padding:12px;border-radius:16px;background:var(--panel2);border:1px solid var(--line);display:flex;flex-direction:column;gap:2px;min-width:0}
.vtrip span{font-size:12px;color:var(--mu)}.vtrip b{font-size:22px;font-weight:700;white-space:nowrap}.vtrip b small{font-size:12px;color:var(--mu);margin-inline-start:3px;font-weight:600}.vtrip em{font-style:normal;font-size:11.5px;color:var(--mu)}
.vtbar{position:relative;height:10px;border-radius:5px;background:rgba(var(--ink),.07);overflow:hidden}
.vtbar i{position:absolute;inset-block:0;inset-inline-start:0;border-radius:5px;background:color-mix(in srgb,var(--teal) 28%,transparent)}.vtbar i.now{background:linear-gradient(90deg,var(--teal),var(--green))}
/* device cards (panels/device.js): an appliance's picture and what it is doing, its doors and warnings, then its controls */
.apcard{display:flex;flex-direction:column}.apcard>.dsec{margin:16px 0 8px}.apcard .vtgt{padding:10px 12px;margin-bottom:0}.apcard .vtgt+.vtgt{margin-top:8px}.apcard .vtv{font-size:26px;min-width:66px}.apcard .ibtn.round{width:44px;height:44px}
.apart{display:flex;align-items:center;gap:16px;padding:14px 16px;border-radius:18px;background:var(--panel2);border:1px solid var(--line);--ac:var(--teal)}
.apart.run{background:radial-gradient(120% 140% at 0 50%,color-mix(in srgb,var(--teal) 17%,transparent),transparent 62%),var(--panel2);border-color:color-mix(in srgb,var(--teal) 35%,transparent)}
.apart.bad{--ac:var(--rose);border-color:color-mix(in srgb,var(--rose) 50%,transparent);background:color-mix(in srgb,var(--rose) 10%,var(--panel2))}.apart.bad .apst>b{color:var(--rose)}.apart.pause .apst>b,.apart.wait .apst>b{color:var(--amber)}
.apart .apsvg{width:112px;height:112px;flex:none;overflow:visible}.apic{width:96px;height:96px;flex:none;display:grid;place-items:center;border-radius:24px;background:rgba(var(--ink),.05)}.apic ha-icon{--mdc-icon-size:52px;color:var(--teal)}
.apst{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.apst>b{font-size:20px;line-height:1.2;font-weight:700;color:var(--hi)}.apst>span{font-size:13px;color:var(--mu)}.apst>em{font-style:normal;font-size:16px;font-weight:700;color:var(--ac);margin-top:4px;font-variant-numeric:tabular-nums}.apst .vtbar{height:7px;margin-top:8px}
.apsvg *{vector-effect:non-scaling-stroke}.apsvg .b{fill:color-mix(in srgb,var(--mu) 26%,var(--sheet));stroke:color-mix(in srgb,var(--mu) 70%,transparent);stroke-width:1.5}.apsvg .glass{fill:color-mix(in srgb,var(--mu) 9%,#0b1120);stroke:color-mix(in srgb,var(--mu) 55%,transparent);stroke-width:1.5}
.apsvg .in{fill:color-mix(in srgb,#ffe9b0 78%,var(--sheet));stroke:color-mix(in srgb,var(--mu) 70%,transparent);stroke-width:1.5}.apsvg .l,.apsvg .shelf,.apsvg .grip,.apsvg .handle,.apsvg .ring,.apsvg .cupl{fill:none;stroke:color-mix(in srgb,var(--mu) 65%,transparent);stroke-width:1.5;stroke-linecap:round}.apsvg .grip{stroke-width:3;stroke:color-mix(in srgb,var(--mu) 90%,transparent)}.apsvg .handle{stroke-width:5}.apsvg .shelf{opacity:.55}.apsvg .ring{stroke-width:3}
.apsvg .knob{fill:color-mix(in srgb,var(--mu) 45%,var(--sheet));stroke:color-mix(in srgb,var(--mu) 80%,transparent);stroke-width:1.2}.apsvg .dot{fill:color-mix(in srgb,var(--mu) 60%,transparent)}.apsvg .dot.on{fill:var(--green);filter:drop-shadow(0 0 4px var(--green))}.apsvg .cold{fill:none;stroke:#7dd3fc;stroke-width:1.8;stroke-linecap:round}
.apsvg text{direction:ltr;unicode-bidi:embed;font-size:15px;font-weight:700;fill:var(--hi);font-family:inherit}.apsvg .in~text{fill:#1e293b}.apsvg .water{fill:color-mix(in srgb,#38bdf8 55%,transparent)}.apsvg .cloth{fill:color-mix(in srgb,#c4b5fd 70%,transparent)}.apsvg .wine{fill:#7f1d3f}.apsvg .cup{fill:#f8fafc;stroke:#94a3b8;stroke-width:1}.apsvg .beam{fill:#fde68a;opacity:.22}
.apsvg .hot{fill:#fb923c;stroke:none}.apsvg .burn{fill:#f97316}.apsvg :is(.glow,.steam,.jet,.air,.heat){opacity:0;fill:none;stroke-linecap:round}.apsvg .steam,.apsvg .air{stroke:color-mix(in srgb,var(--hi) 60%,transparent);stroke-width:2.2}.apsvg .jet{stroke:#7dd3fc;stroke-width:2.5;stroke-dasharray:3 4}.apsvg .jet.pour{stroke:#92400e;stroke-dasharray:none}.apsvg .heat{stroke:#fb923c;stroke-width:2.5}
.apsvg.run .glow{opacity:.5;animation:apglow 2.4s ease-in-out infinite}.apsvg.run .heat,.apsvg.run .jet{opacity:.95}.apsvg.run .steam,.apsvg.run .air{animation:apsteam 2.4s ease-out infinite}.apsvg.run .s1{animation-delay:.7s}.apsvg.run .s2{animation-delay:1.4s}.apsvg.run .drum{transform-origin:60px 68px;animation:apspin 3.2s linear infinite}.apsvg.run .spray{transform-origin:60px 58px}.apsvg.run .jet:not(.pour){animation:apdash 1s linear infinite}.apsvg.run .drive{animation:apdrive 3s ease-in-out infinite}
.apsvg.off{opacity:.62}@keyframes apglow{50%{opacity:.85}}@keyframes apsteam{0%{opacity:0;transform:translateY(5px)}45%{opacity:.8}100%{opacity:0;transform:translateY(-7px)}}@keyframes apspin{to{transform:rotate(360deg)}}@keyframes apdash{to{stroke-dashoffset:-14}}@keyframes apdrive{25%{transform:translateX(3px)}75%{transform:translateX(-3px)}}
.apart.fire{flex-direction:column;align-items:stretch;gap:10px;padding:12px}.apart.fire.run{background:radial-gradient(90% 90% at 50% 45%,color-mix(in srgb,var(--ac) 20%,transparent),transparent 75%),var(--panel2);border-color:color-mix(in srgb,var(--ac) 40%,transparent)}.apart.fire .apst{align-items:center;text-align:center}
.firesvg{display:block;width:100%;max-width:380px;height:auto;margin:0 auto}.firesvg.off{opacity:.55}.firesvg .fl{transform-box:fill-box;transform-origin:50% 100%;animation:fpflick var(--fd,1.4s) ease-in-out infinite}.firesvg .fl:nth-child(2n){animation-name:fpsway}.firesvg .fl:nth-child(3n){animation-duration:calc(var(--fd,1.4s)*1.35)}.firesvg .fls{mix-blend-mode:screen}
.firesvg .glo{opacity:var(--go,.5);animation:fpglow calc(var(--fd,1.4s)*1.7) ease-in-out infinite}.firesvg.on .bed{animation:fpbed 3.6s ease-in-out infinite}.firesvg .pil{transform-box:fill-box;transform-origin:50% 100%;animation:fpflick 1.1s ease-in-out infinite}
@keyframes fpflick{0%,100%{transform:scale(1,.86) skewX(2deg)}35%{transform:scale(.93,1.06) skewX(-3deg)}65%{transform:scale(1.05,.93) skewX(3deg)}}@keyframes fpsway{0%,100%{transform:scale(1,1.04) skewX(-3deg)}40%{transform:scale(1.06,.84) skewX(3deg)}75%{transform:scale(.94,1) skewX(-1deg)}}@keyframes fpglow{50%{opacity:calc(var(--go,.5)*.78)}}@keyframes fpbed{50%{filter:brightness(.82)}}
.sws.fsw{flex:1 0 100%;padding:4px 0 2px}.fsw .sw{width:32px;height:32px}.fsw .sw.swcur{border-color:var(--sheet);box-shadow:0 0 0 2.5px var(--hi)}@media (prefers-reduced-motion:reduce){.firesvg *{animation:none!important}}
.apsvg .hotl{fill:none;stroke:#fb923c;stroke-width:2.4;stroke-linecap:round;opacity:.25}.apsvg.run .hotl{opacity:1}.apsvg .fan{transform-origin:var(--fx,60px) var(--fy,60px)}.apsvg.run .fan{animation:apspin 1.4s linear infinite}.apsvg .fish{fill:#fb923c;stroke:none}.apsvg .fill{fill:color-mix(in srgb,var(--amber) 80%,transparent);stroke:none}.apsvg .who{fill:color-mix(in srgb,var(--teal) 70%,var(--sheet));stroke:none}
/* the thermostat's dial, and a speaker's buttons (panels/gadget.js) */
.apart.dialbox{flex-direction:column;align-items:center;gap:6px;padding:14px;--ac:var(--dc)}.apart.dialbox.run{background:radial-gradient(90% 80% at 50% 40%,color-mix(in srgb,var(--dc) 20%,transparent),transparent 75%),var(--panel2);border-color:color-mix(in srgb,var(--dc) 42%,transparent)}
.dial{width:min(260px,100%);display:block;overflow:visible}.dial text{fill:var(--hi);text-anchor:middle;font-family:inherit;font-variant-numeric:tabular-nums;pointer-events:none}.dial .s{fill:var(--mu)}.dial .dhit{fill:none;stroke:transparent;stroke-width:44;stroke-linecap:round;pointer-events:stroke;cursor:pointer;touch-action:none}
.dialrow{display:flex;align-items:center;justify-content:center;gap:18px;margin-top:-34px;direction:ltr}.dialrow .ibtn.round{width:52px;height:52px;background:color-mix(in srgb,var(--sheet) 82%,var(--mu))}
.mbar{grid-column:1/-1;display:flex;gap:8px}.mbar .cbtn{flex:1}.mbar .cbtn:not(.soft){flex:2}[dir=rtl] .mbar{direction:ltr}.apcard .mrow+.modes,.apcard .vtgt+.modes{margin-top:8px}.apcard .dsec+.modes,.apcard .modes+.picks{margin-top:0}.apcard .modes+.picks{margin-top:10px}
@media (prefers-reduced-motion:reduce){.apsvg.run *{animation:none!important}.apsvg.run :is(.steam,.air){opacity:.7}}
.apchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.apchip{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:999px;font-size:12px;color:var(--mu);background:var(--panel2);border:1px solid var(--line)}.apchip ha-icon{--mdc-icon-size:15px}.apchip.bad{color:var(--rose);border-color:color-mix(in srgb,var(--rose) 50%,transparent);background:color-mix(in srgb,var(--rose) 12%,transparent)}
.apchip.warn{color:var(--amber);border-color:color-mix(in srgb,var(--amber) 45%,transparent)}
.mrow.apal{margin:8px 0 0}.mrow.apal.warn{border-color:color-mix(in srgb,var(--amber) 50%,transparent);background:color-mix(in srgb,var(--amber) 11%,transparent)}.mrow.apal.warn :is(ha-icon,b){color:var(--amber)}.mrow.apal.bad{border-color:color-mix(in srgb,var(--rose) 50%,transparent);background:color-mix(in srgb,var(--rose) 12%,transparent)}.mrow.apal.bad :is(ha-icon,b){color:var(--rose)}
.apgo{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}.cbtn.soft{background:var(--panel2);border-color:var(--line);color:var(--tx)}.cbtn.confirm,.vct.confirm{position:relative}.apcard .pick{min-height:42px}
.cnum.aprng{flex-wrap:wrap;row-gap:4px}.cnum.aprng>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.cnum.aprng input{flex:1 0 100%}.apcard .vcts+.cctl{margin-top:10px}.apcard .vct{padding:11px 12px}.apcard .vct b{font-size:13px;line-height:1.25}.apcard .vtrip{margin:0}.apcard .vtrip b{font-size:18px}.apcard .vtrip div{cursor:pointer}.apcard .vtrip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.apcare{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:6px 10px;padding:10px 12px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);margin-bottom:6px;font-size:12.5px;cursor:pointer}.apcare ha-icon{color:var(--mu)}.apcare b{font-size:11.5px;color:var(--mu)}.apcare .vtbar{grid-column:1/-1;height:5px}.apcard>.almore{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:10px;margin-bottom:0}.apcard>.almore ha-icon{--mdc-icon-size:16px}.apcard>.almore+.mrow{margin-top:8px}
.aprow b{flex:none;max-width:62%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.aprow ha-icon.apch{--mdc-icon-size:18px;opacity:.6}[dir=rtl] .aprow ha-icon.apch{transform:scaleX(-1)}.aprow .apw{--mdc-icon-size:17px;color:var(--amber)!important}.aprow .pow{margin:-6px 0}.aprow .pow ha-icon{color:inherit}
@media (max-width:520px){.vacts{grid-template-columns:repeat(3,minmax(0,1fr))}.vname{font-size:24px}.vbat>b{font-size:38px}.vstat b{font-size:17px}.vstage{grid-template-columns:1fr minmax(120px,1.3fr) 1fr}.vcar{min-height:220px}.vct{padding:12px}}
:host([look=light]) .vcabin{background:#e8ebf0}:host([look=light]) .vtire:not(.low),:host([look=light]) .vcap,:host([look=light]) .vlock{background:rgba(255,255,255,.88);color:#0f172a}

/* ---------- Music (panels/media.js) ---------- */
.mpl{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:-4px 0 12px;padding-bottom:2px}
.mpl button{flex:none;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:999px;background:var(--panel2);border:1px solid var(--line);font-size:12.5px;color:var(--mu);max-width:200px}
.mpl button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mpl ha-icon{--mdc-icon-size:16px}
.mpl button.on{color:var(--hi);border-color:color-mix(in srgb,var(--violet) 60%,transparent);background:color-mix(in srgb,var(--violet) 18%,transparent)}.mpl button.playing ha-icon{color:var(--violet)}
.tvt{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;padding:4px;margin:-4px 0 12px;border-radius:14px;background:var(--panel2);border:1px solid var(--line)}
.tvt.many{grid-auto-columns:minmax(104px,1fr);overflow-x:auto;scrollbar-width:none}
.tvt button{min-height:48px;min-width:0;padding:5px 6px;border-radius:11px;border:0;background:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:var(--tx);transition:background .2s}
.tvt button b{display:flex;align-items:center;gap:6px;max-width:100%;font-size:12.5px;font-weight:600}
.tvt button b span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tvt button em{font-style:normal;font-size:11px;color:var(--mu);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tvt button i{flex:none;width:7px;height:7px;border-radius:50%;background:var(--mu)}
.tvt button.play i{background:#f472b6;box-shadow:0 0 8px #f472b6}
.tvt button.pause i{background:var(--amber)}
.tvt button.off i{background:color-mix(in srgb,var(--mu) 55%,transparent)}
.tvt button .std{flex:none;width:8px;height:8px;border-radius:50%;text-decoration:none;background:#fb923c;box-shadow:0 0 0 2px color-mix(in srgb,#fb923c 30%,transparent)}
.tvt button .std.out{background:#fb7185;box-shadow:0 0 0 2px color-mix(in srgb,#fb7185 30%,transparent)}
.tvt button.on{background:color-mix(in srgb,#f472b6 16%,var(--panel2));box-shadow:inset 0 0 0 1px color-mix(in srgb,#f472b6 40%,transparent)}
.mnp{position:relative;display:flex;gap:16px;align-items:center;padding:14px;border-radius:20px;overflow:hidden;isolation:isolate;border:1px solid var(--line);margin-bottom:12px;background:linear-gradient(120deg,rgba(139,92,246,.22),rgba(236,72,153,.12))}
.mnp::before{content:"";position:absolute;inset:-30px;z-index:-1;background:var(--art,none) center/cover;filter:blur(28px) saturate(140%);opacity:.55}
.mnp::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(6,10,20,.55),rgba(6,10,20,.2))}
.mart{width:96px;height:96px;flex:none;border-radius:16px;overflow:hidden;display:grid;place-items:center;background:rgba(0,0,0,.35);box-shadow:0 12px 28px -10px rgba(0,0,0,.7);cursor:pointer}
.mart img{width:100%;height:100%;object-fit:cover}.mart ha-icon{--mdc-icon-size:40px;color:var(--violet)}
.mtx{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px;color:#f1f5f9}
.mtx b{font-size:17px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mtx span{font-size:13px;color:rgba(241,245,249,.78);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mtx em{font-style:normal;font-size:12px;color:rgba(241,245,249,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mnp.playing .eq i{animation:eq .9s ease-in-out infinite alternate}.mnp.playing .eq i:nth-child(2){animation-delay:-.3s}.mnp.playing .eq i:nth-child(3){animation-delay:-.6s}.mnp.playing .eq i:nth-child(4){animation-delay:-.15s}.mnp .eq i{background:var(--violet)}
.mprog{margin:0 2px 10px}.mprog.seek{cursor:pointer}.mprog .bar{height:6px;border-radius:3px;background:rgba(var(--ink),.1);overflow:hidden}
.mprog .bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#8b5cf6,#ec4899);transition:width 1s linear}
[dir=rtl] .mprog .bar{transform:scaleX(-1)}
.mtime{display:flex;justify-content:space-between;font-size:11.5px;color:var(--mu);margin-top:5px;font-variant-numeric:tabular-nums}
.mctl .ibtn.on{color:var(--violet);border-color:color-mix(in srgb,var(--violet) 55%,transparent);background:color-mix(in srgb,var(--violet) 14%,transparent)}
.mvol{display:flex;align-items:center;gap:8px}.mvol .slrow{flex:1}
.mfoot{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.mbtn{display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:12px;background:var(--panel2);border:1px solid var(--line);font-size:12.5px}.mbtn ha-icon{--mdc-icon-size:17px;color:var(--violet)}
.mempty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:24px 10px;color:var(--mu);font-size:13px;text-align:center}.mempty ha-icon{--mdc-icon-size:30px}
.mlback{display:inline-flex;align-items:center;gap:4px;margin:0 0 10px;padding:6px 10px 6px 4px;border-radius:10px;background:var(--panel2);border:1px solid var(--line);font-size:12.5px;color:var(--mu)}
.mlwait{display:grid;place-items:center;padding:30px}
.mlgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px}
.mli{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0}.mli>span{font-size:12px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mlt{aspect-ratio:1;border-radius:14px;overflow:hidden;display:grid;place-items:center;background:var(--panel2);border:1px solid var(--line)}.mlt img{width:100%;height:100%;object-fit:cover}.mlt ha-icon{--mdc-icon-size:34px;color:var(--violet)}
.mlp{position:absolute;top:6px;right:6px;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#ec4899,#8b5cf6);box-shadow:0 4px 12px -4px rgba(0,0,0,.6)}[dir=rtl] .mlp{right:auto;left:6px}
.mlp ha-icon{--mdc-icon-size:18px;color:#fff}
@media (max-width:520px){.mart{width:78px;height:78px}.mtx b{font-size:15.5px}}
/* Christmas (`christmas`: on, or in the season): a string of lights along the top of each card, its bulbs swapping
   colors, and light snow falling behind the cards. Only transforms and opacity are animated (cheap); none with reduced motion */
.xsnow{display:none}
:host([xmas]) .xsnow{display:block;position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}
/* the snow falls at the same speed on any page (it went faster the taller the page was: a blizzard on a phone), in 2 px
   steps 20 times a second: every step makes the frosted glass of the cards in front of it draw again, so 60 a second
   kept the graphics busy all season. Each layer moves down one tile of its pattern and starts again (seamless) */
.xsnow::before,.xsnow::after{content:'';position:absolute;left:0;right:0;top:-220px;height:calc(100% + 220px);will-change:transform;
  background-image:radial-gradient(2px 2px at 20px 30px,#fff 60%,transparent),radial-gradient(1.5px 1.5px at 90px 120px,rgba(255,255,255,.85) 60%,transparent),radial-gradient(2.5px 2.5px at 160px 60px,rgba(255,255,255,.9) 60%,transparent),radial-gradient(1.5px 1.5px at 230px 170px,rgba(255,255,255,.7) 60%,transparent),radial-gradient(2px 2px at 300px 90px,#fff 60%,transparent);
  background-size:320px 220px;opacity:.55;animation:xsnow 5.5s steps(110) infinite}
.xsnow::after{top:-300px;height:calc(100% + 300px);background-size:420px 300px;opacity:.35;animation:xsnow2 12s steps(240) infinite}
@keyframes xsnow{from{transform:translateY(0)}to{transform:translateY(220px)}}
@keyframes xsnow2{from{transform:translateY(0)}to{transform:translateY(300px)}}
@keyframes xblink{to{opacity:1}}
/* the pictures of the decorations (garland, holly, snow, bows…) are put in by the card from christmas.js (xmasCss) */
@media (prefers-reduced-motion:reduce){.xsnow::before,.xsnow::after,:host([xmas]) .card::after{animation:none}}
/* phones and tablets: Android's WebView flashed the page behind a popup as it opened. The blur and tint sit on their own
   layer behind the popup, shown at once and never animated, and the popup only moves in (no fade): up from the bottom on
   a phone, a small scale on a tablet. will-change keeps the popup on one layer for as long as it is open: without it,
   the moment its opening animation ended the popup was painted afresh, and Android showed one frame without its
   background (the page behind showed through it, sharp) */
@media (pointer:coarse){
.sheet-bg,.rpop{background:none;backdrop-filter:none;-webkit-backdrop-filter:none}
.sheet-bg::before,.rpop::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:rgba(2,6,23,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.sheet-bg.open,.rpop.open{animation:none}
.sheet,.rpop .drawer,.rpop .drawer.open,[dir=rtl].rpop .drawer{will-change:transform;animation:popm .22s cubic-bezier(.2,.8,.2,1)}@keyframes popm{from{transform:scale(.96) translateY(10px)}}
}
@media (pointer:coarse) and (max-width:860px){.sheet,.rpop .drawer,.rpop .drawer.open,[dir=rtl].rpop .drawer{animation:shup .28s cubic-bezier(.2,.8,.2,1)}@keyframes shup{from{transform:translateY(100%)}}}
@media (pointer:coarse) and (prefers-reduced-motion:reduce){.sheet,.rpop .drawer,.rpop .drawer.open,[dir=rtl].rpop .drawer{animation:none}}
/* Terracotta theme (`theme: terracotta`), in a dark and a light version (`appearance` picks which, as for the classic
   look): warm earth colors (terracotta, mustard, sage, dusty blue) on textured, paper-like cards instead of glass.
   Each tab has its own color. Only the full card has it. */
:host([theme=terracotta]){--bg:#19212d;--card:#222c3a;--panel:#222c3a;--panel2:rgba(255,240,222,.045);--line:rgba(255,236,214,.1);--tx:#f1e7d8;--mu:#a69e92;--ink:255,242,226;--s1:28,36,49;--s2:31,40,54;--s3:36,46,61;--hi:#fbf3e7;--sheet:#212b39;
  --teal:#93c19d;--green:#93c19d;--amber:#e6a94d;--rose:#e97a5c;--violet:#c99bb9;--blue:#92b2cf;
  --t-clay:#c9573e;--t-rust:#7d3a2c;--t-sage:#5f8a69;--t-mustard:#b77c2c;--t-slate:#4a6684;
  --grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 .95 0 0 0 0 .88 0 0 0 .075 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  --weave:repeating-linear-gradient(90deg,rgba(255,240,220,.018) 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0 1px,transparent 1px 5px)}
:host([theme=terracotta][look=light]){--bg:#efe4d3;--card:#f8f0e4;--panel:#f8f0e4;--panel2:rgba(92,62,40,.05);--line:rgba(92,62,40,.13);--tx:#3a2d25;--mu:#85766a;--ink:70,48,32;--s1:248,240,228;--s2:248,240,228;--s3:246,237,224;--hi:#2e231c;--sheet:#faf3e8;
  --teal:#4e8a5c;--green:#4e8a5c;--amber:#a8691a;--rose:#c4513a;--violet:#8d5a7d;--blue:#45729a;
  --t-clay:#f0c4ae;--t-rust:#f2d3c2;--t-sage:#d5e5d2;--t-mustard:#f3dcae;--t-slate:#d6e0ea;
  --grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .24 0 0 0 0 .15 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  --weave:repeating-linear-gradient(90deg,rgba(92,62,40,.022) 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,rgba(255,255,255,.18) 0 1px,transparent 1px 5px)}
:host([theme=terracotta]) .app:not(.solo),:host([theme=terracotta]) .sbpage{background:var(--grain),var(--weave),radial-gradient(900px 600px at 0% -10%,rgba(201,87,62,.14),transparent 60%),radial-gradient(800px 600px at 100% 100%,rgba(95,138,105,.12),transparent 60%),var(--bg)}
:host([theme=terracotta]) .aurora{display:none}
/* the cards: paper, not glass */
:host([theme=terracotta]) .card{background:var(--grain),var(--weave),var(--card);border:1px solid var(--line);border-radius:22px;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:0 1px 0 rgba(255,240,220,.06) inset,0 14px 30px -18px rgba(0,0,0,.75),0 0 0 4px rgba(0,0,0,.08)}
:host([theme=terracotta][look=light]) .card{box-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 12px 26px -18px rgba(92,62,40,.45),0 0 0 4px rgba(92,62,40,.04)}
:host([theme=terracotta]) .ch>ha-icon{color:var(--teal);background:color-mix(in srgb,var(--teal) 16%,transparent);border:1px solid color-mix(in srgb,var(--teal) 35%,transparent)}
:host([theme=terracotta]) .title>ha-icon{color:var(--teal);background:color-mix(in srgb,var(--teal) 18%,transparent);border:1px solid color-mix(in srgb,var(--teal) 40%,transparent);box-shadow:0 8px 20px -12px rgba(0,0,0,.6)} /* the header's home icon, in the theme's colors */
:host([theme=terracotta]) .ch h3{font-size:16px;font-weight:600}
:host([theme=terracotta]) .clock #time,:host([theme=terracotta][look=light]) .clock #time{background:none;color:var(--hi);-webkit-text-fill-color:currentColor}
:host([theme=terracotta]) :is(.person,.person i){border-color:var(--bg)}
:host([theme=terracotta]) .person{background:linear-gradient(135deg,#c9573e,#e6a94d)}
:host([theme=terracotta]) .foot{color:var(--mu);opacity:.75}
/* header chips: each tinted with its own color */
:host([theme=terracotta]) .chip{background:var(--grain),color-mix(in srgb,var(--c,#7f8ea3) 18%,var(--card));border-color:color-mix(in srgb,var(--c,#7f8ea3) 40%,transparent);backdrop-filter:none;-webkit-backdrop-filter:none}
:host([theme=terracotta]) .chip.warn{background:color-mix(in srgb,var(--rose) 26%,var(--card));border-color:color-mix(in srgb,var(--rose) 60%,transparent)}
/* the tab bar: one color per tab, the open one filled */
:host([theme=terracotta]) .tabs{background:var(--grain),color-mix(in srgb,var(--card) 92%,transparent);border-color:var(--line);box-shadow:0 12px 26px -16px rgba(0,0,0,.6)}
:host([theme=terracotta][look=light]) .tabs{box-shadow:0 10px 22px -16px rgba(92,62,40,.45)}
:host([theme=terracotta]) .tb{--tc:var(--teal);--gc:var(--tc)}
:host([theme=terracotta]) .tb:is([data-tab=security],[data-tab=car]){--tc:var(--rose)}
:host([theme=terracotta]) .tb:is([data-tab=energy],[data-tab=system]){--tc:var(--amber)}
:host([theme=terracotta]) .tb:is([data-tab=calendar],[data-tab=water],[data-tab=media]){--tc:var(--blue)}
/* something running (an AC on…): only the icon glows, in the tab's color; the tab is not filled like the open one */
:host([theme=terracotta]) .tb.glow .ti ha-icon,:host([theme=terracotta][look=light]) .tb.glow .ti ha-icon{color:var(--tc);filter:drop-shadow(0 0 5px color-mix(in srgb,var(--gc) var(--gl,60%),transparent))}
:host([theme=terracotta]) .tb.glow:not(.on) .tl{color:color-mix(in srgb,var(--tc) 70%,var(--tx))}
:host([theme=terracotta]) .tb.on{color:var(--hi)}
:host([theme=terracotta]) .tb.on::before{background:color-mix(in srgb,var(--tc) 30%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tc) 60%,transparent),0 3px 10px -5px color-mix(in srgb,var(--tc) 70%,transparent)}
:host([theme=terracotta]) .tb.on ha-icon{color:var(--tc)}
:host([theme=terracotta]) .seg{background:rgba(var(--ink),.06)}
:host([theme=terracotta]) .seg button.on,:host([theme=terracotta][look=light]) .seg button.on{background:var(--card);color:var(--tx);box-shadow:inset 0 0 0 1px var(--line),0 2px 6px rgba(0,0,0,.18)}
/* rows: tinted with the theme's colors */
:host([theme=terracotta]) .mrow.on{border-color:color-mix(in srgb,var(--teal) 50%,transparent);background:color-mix(in srgb,var(--teal) 13%,transparent)}
:host([theme=terracotta]) .mrow.open{border-color:color-mix(in srgb,var(--rose) 50%,transparent);background:color-mix(in srgb,var(--rose) 13%,transparent)}
:host([theme=terracotta]) .mrow.zbw{border-color:color-mix(in srgb,var(--amber) 50%,transparent);background:color-mix(in srgb,var(--amber) 13%,transparent)}
:host([theme=terracotta]) .ibtn.on{background:color-mix(in srgb,var(--teal) 20%,transparent);border-color:color-mix(in srgb,var(--teal) 50%,transparent)}
/* Home Lab: earth-colored gauges */
:host([theme=terracotta]) #lab .r4 .ring:nth-child(1) .rf{stroke:var(--teal)!important}
:host([theme=terracotta]) #lab .r4 .ring:nth-child(2) .rf{stroke:#7fb5a8!important}
:host([theme=terracotta]) #lab .r4 .ring:nth-child(3) .rf{stroke:var(--amber)!important}
:host([theme=terracotta]) #lab .r4 .ring:nth-child(4) .rf{stroke:var(--rose)!important}
/* Zigbee: the facts in mustard, the button to open it in sage */
:host([theme=terracotta]) .zbfact{background:var(--grain),color-mix(in srgb,var(--t-mustard) 55%,var(--card));border-color:color-mix(in srgb,var(--amber) 55%,transparent)}
:host([theme=terracotta]) .zbfact small{color:color-mix(in srgb,var(--amber) 65%,var(--tx))}
:host([theme=terracotta]) .zbgo,:host([theme=terracotta][look=light]) .zbgo{color:var(--tx);background:var(--grain),color-mix(in srgb,var(--t-sage) 70%,var(--card));border-color:color-mix(in srgb,var(--teal) 60%,transparent)}
:host([theme=terracotta]) .zbgo span{color:color-mix(in srgb,var(--tx) 75%,transparent)}
/* the pop-ups (sheets, the room panel, its pinned header, the toast): the same paper texture as the cards */
:host([theme=terracotta]) .sheet{background:var(--grain),var(--weave),var(--sheet);border-color:var(--line)}
:host([theme=terracotta]) .drawer,:host([theme=terracotta][look=light]) .viewport .drawer{background:var(--grain),var(--weave),rgb(var(--s2));border-color:var(--line);backdrop-filter:none;-webkit-backdrop-filter:none}
:host([theme=terracotta]) .drawer .dh,:host([theme=terracotta][look=light]) .viewport .drawer .dh{background:var(--grain),var(--weave),rgb(var(--s2));backdrop-filter:none;-webkit-backdrop-filter:none}
:host([theme=terracotta]) .toast{background:var(--grain),var(--weave),var(--sheet);color:var(--tx);border-color:var(--line)}
/* the 3D view keeps a dark picture: in the light version it takes the dark version's warm colors */
:host([theme=terracotta][look=light]) :is(.viewport,.cam){--ink:255,242,226;--s1:28,36,49;--s2:31,40,54;--s3:36,46,61;--hi:#fbf3e7;--tx:#f1e7d8;--mu:#a69e92;--line:rgba(255,236,214,.1);--panel2:rgba(255,240,222,.045);--teal:#93c19d;--green:#93c19d;--amber:#e6a94d;--rose:#e97a5c;--violet:#c99bb9;--blue:#92b2cf}
:host([theme=terracotta][look=light]) .viewport .drawer{--ink:70,48,32;--s1:248,240,228;--s2:248,240,228;--s3:248,240,228;--hi:#2e231c;--tx:#3a2d25;--mu:#85766a;--line:rgba(92,62,40,.13);--panel2:rgba(92,62,40,.05);--teal:#4e8a5c;--green:#4e8a5c;--amber:#a8691a;--rose:#c4513a;--violet:#8d5a7d;--blue:#45729a}
/* Carbon theme (`theme: carbon`), in a dark and a light version (`appearance` picks which, as for the classic look):
   matte graphite instead of glass. Opaque cards, and inside them raised panels (rows, tiles, the open tab, the heading
   icons) with a thin light top edge and a soft shadow below; thick ring gauges with a glow in their own color. */
:host([theme=carbon]){--bg:#131418;--card:#1c1d22;--panel:#1c1d22;--panel2:rgba(255,255,255,.035);--line:rgba(255,255,255,.065);--tx:#f4f5f7;--mu:#8e929b;--ink:255,255,255;--s1:28,29,34;--s2:31,32,38;--s3:35,36,41;--hi:#fff;--sheet:#1c1d22;
  --teal:#45bf6c;--green:#45bf6c;--amber:#f7a43b;--rose:#e8594a;--violet:#6973ec;--blue:#4fa3d9;
  --zb-ok:#45bf6c;--zb-ok2:#6973ec;--zb-warn:#f7a43b;--zb-bad:#e8594a;--bt-ok:#45bf6c;--bt-mid:#f7a43b;--bt-low:#e8594a;
  --c-raise:#232429;--c-edge:rgba(255,255,255,.075);--c-track:#26282d;
  --c-card-sh:inset 0 1px 0 rgba(255,255,255,.07),0 12px 24px -12px rgba(0,0,0,.85),0 2px 4px rgba(0,0,0,.35);
  --c-raise-sh:inset 0 1px 0 rgba(255,255,255,.075),0 6px 12px -6px rgba(0,0,0,.75),0 1px 2px rgba(0,0,0,.4)}
:host([theme=carbon][look=light]){--bg:#e9eaed;--card:#f6f7f9;--panel:#f6f7f9;--panel2:rgba(20,22,28,.035);--line:rgba(20,22,28,.085);--tx:#1b1d22;--mu:#6a6e78;--ink:20,22,28;--s1:246,247,249;--s2:246,247,249;--s3:240,241,244;--hi:#0e0f12;--sheet:#f6f7f9;
  --teal:#1f9a4a;--green:#1f9a4a;--amber:#c47a12;--rose:#d0402f;--violet:#4f55db;--blue:#2675b0;
  --zb-ok:#22a24c;--zb-ok2:#5558e6;--zb-warn:#d98a14;--zb-bad:#d2433b;--bt-ok:#22a24c;--bt-mid:#d98a14;--bt-low:#d2433b;
  --c-raise:#eeeff2;--c-edge:rgba(255,255,255,.95);--c-track:#e1e3e7;
  --c-card-sh:inset 0 1px 0 rgba(255,255,255,.9),0 10px 22px -14px rgba(20,22,28,.4),0 1px 3px rgba(20,22,28,.08);
  --c-raise-sh:inset 0 1px 0 rgba(255,255,255,.95),0 4px 10px -6px rgba(20,22,28,.35),0 1px 2px rgba(20,22,28,.08)}
:host([theme=carbon]) .app:not(.solo),:host([theme=carbon]) .sbpage{background:repeating-linear-gradient(90deg,rgba(var(--ink),.008) 0 1px,transparent 1px 3px),var(--bg)} /* a faint brushed grain */
:host([theme=carbon]) .aurora{display:none}
/* the cards: matte, not glass */
:host([theme=carbon]) .card{background:var(--card);border:1px solid transparent;border-radius:20px;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:var(--c-card-sh)}
:host([theme=carbon][look=light]) .card{border-color:var(--line)}
:host([theme=carbon]) .ch>ha-icon{--mdc-icon-size:18px;padding:8px;border-radius:10px;color:color-mix(in srgb,var(--tx) 70%,var(--mu));background:var(--c-raise);box-shadow:var(--c-raise-sh)}
:host([theme=carbon]) .acard .ch>ha-icon{color:var(--rose)}
:host([theme=carbon]) .title>ha-icon{color:var(--tx);background:var(--c-raise);box-shadow:var(--c-raise-sh)} /* the header's home icon */
:host([theme=carbon]) .ch h3{font-size:16px;font-weight:600}
:host([theme=carbon]) .clock #time,:host([theme=carbon][look=light]) .clock #time{background:none;color:var(--hi);-webkit-text-fill-color:currentColor}
:host([theme=carbon]) .person{background:linear-gradient(135deg,#3a3c44,#24262b);border-color:var(--c-raise)}
:host([theme=carbon]) .person i{border-color:var(--bg)}
:host([theme=carbon][look=light]) .person{background:linear-gradient(135deg,#d6d8de,#b9bcc4)}
:host([theme=carbon]) .foot{color:var(--mu);opacity:.8}
/* header chips: matte pills, the icon in a tinted circle */
:host([theme=carbon]) .chip{background:var(--card);border-color:transparent;box-shadow:var(--c-card-sh);backdrop-filter:none;-webkit-backdrop-filter:none;font-weight:600}
:host([theme=carbon][look=light]) .chip{border-color:var(--line)}
:host([theme=carbon]) .chip.warn{background:color-mix(in srgb,var(--rose) 14%,var(--card));border-color:color-mix(in srgb,var(--rose) 45%,transparent)}
/* the tab bar: the open tab is a raised panel; one with something running only glows, as in the other themes */
:host([theme=carbon]) .tabs{background:color-mix(in srgb,var(--card) 94%,transparent);border-color:transparent;box-shadow:var(--c-card-sh);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
:host([theme=carbon][look=light]) .tabs{border-color:var(--line)}
:host([theme=carbon]) .tb{border-radius:11px}
:host([theme=carbon]) .tb.on{color:var(--hi);--gc:var(--tx)}
:host([theme=carbon]) .tb.on::before{background:var(--c-raise);box-shadow:var(--c-raise-sh)}
:host([theme=carbon]) .tb.on ha-icon{color:var(--tx)}
:host([theme=carbon]) .tb .bd{background:#e8573f;color:#fff;box-shadow:0 0 0 2px var(--card)}
:host([theme=carbon]) .seg{background:rgba(0,0,0,.22);border-color:var(--line);box-shadow:inset 0 2px 4px rgba(0,0,0,.35)}
:host([theme=carbon][look=light]) .seg{background:rgba(20,22,28,.05);box-shadow:inset 0 1px 3px rgba(20,22,28,.12)}
:host([theme=carbon]) .seg button.on,:host([theme=carbon][look=light]) .seg button.on{background:var(--c-raise);color:var(--tx);box-shadow:var(--c-raise-sh)}
/* rows, tiles and facts: raised panels */
:host([theme=carbon]) :is(.lrow,.mrow,.tile,.vm,.vmmore,.dev,.zbfact,.ibtn,.stats3>div,.kpis>div){background:var(--c-raise);border-color:transparent;box-shadow:var(--c-raise-sh)}
:host([theme=carbon][look=light]) :is(.lrow,.mrow,.tile,.vm,.vmmore,.dev,.zbfact,.ibtn,.stats3>div,.kpis>div){border-color:var(--line)}
/* the other tabs' tiles, buttons and panels (At a glance, locks, alarm, AC, car, valves, players…): raised too; one showing a
   state (on, open, an alert) keeps its tint and its colored edge */
:host([theme=carbon]) :is(.gl,.lock,.abtn,.alarm,.dsum>*,.ac,.mbtn,.rtemp,.pick,.vact,.vchip,.vtrip>div,.cnum,.cbtn,.valve,.ni,.mpl>*,.mnp,.ubtn,.dstats>div){box-shadow:var(--c-raise-sh)}
:host([theme=carbon]) :is(.gl,.lock,.abtn,.dsum button,.mbtn,.rtemp,.pick,.vact,.vchip,.vtrip>div,.cnum,.valve,.mpl>*,.dstats>div):not(.on,.bad,.warn,.open,.low,.playing){background:var(--c-raise);border-color:transparent}
:host([theme=carbon][look=light]) :is(.gl,.lock,.abtn,.dsum button,.mbtn,.rtemp,.pick,.vact,.vchip,.vtrip>div,.cnum,.valve,.mpl>*,.dstats>div):not(.on,.bad,.warn,.open,.low,.playing){border-color:var(--line)}
/* the rest of the card's boxes (Media's library, coming up and downloads, Calendar, Energy history, Zigbee, weather…): raised too */
:host([theme=carbon]) :is(.almore,.dac,.door,.ehlg .lg,.fbtn,.jfback,.jfep,.jfseas button,.key,.labnodes button,.mdl>*,.mempty,.mlback,.mlib>div,.mlt,.mqi,.mqr,.msv,.mup,.mupchips span,.opt,.rchip,.rnrow,.swr,.tdclear,.tdrow,.tlrk,.apart,.apcare,.apchip,.vct,.vsg,.vtgt,.wte,.wxd,.wxs,.yrow,.ysum,.zbchip,.zbdet,.zbroute,.ehbal,.upv,.ehnav,.cwtoday,.cwdesc){box-shadow:var(--c-raise-sh);border-style:solid}
:host([theme=carbon]) :is(.almore,.dac,.door,.ehlg .lg,.fbtn,.jfback,.jfep,.jfseas button,.key,.labnodes button,.mdl>*,.mempty,.mlback,.mlib>div,.mlt,.mqi,.mqr,.msv,.mup,.mupchips span,.opt,.rchip,.rnrow,.swr,.tdclear,.tdrow,.tlrk,.apart,.apcare,.apchip,.vct,.vsg,.vtgt,.wte,.wxd,.wxs,.yrow,.ysum,.zbchip,.zbdet,.zbroute,.ehbal,.upv,.ehnav,.cwtoday,.cwdesc):not(.on,.bad,.warn,.open,.low,.playing,.sel,.active,.today){background:var(--c-raise);border-color:transparent}
:host([theme=carbon][look=light]) :is(.almore,.dac,.door,.ehlg .lg,.fbtn,.jfback,.jfep,.jfseas button,.key,.labnodes button,.mdl>*,.mempty,.mlback,.mlib>div,.mlt,.mqi,.mqr,.msv,.mup,.mupchips span,.opt,.rchip,.rnrow,.swr,.tdclear,.tdrow,.tlrk,.apart,.apcare,.apchip,.vct,.vsg,.vtgt,.wte,.wxd,.wxs,.yrow,.ysum,.zbchip,.zbdet,.zbroute,.ehbal,.upv,.ehnav,.cwtoday,.cwdesc):not(.on,.bad,.warn,.open,.low,.playing,.sel,.active,.today){border-color:var(--line)}
/* status pills (Online, Playing…): their tint, raised like the panels */
:host([theme=carbon]) .pill:not(.cnt){box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 4px 10px -5px rgba(0,0,0,.7),0 1px 2px rgba(0,0,0,.35)}
:host([theme=carbon][look=light]) .pill:not(.cnt){box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 3px 8px -5px rgba(20,22,28,.35)}
:host([theme=carbon]) .vmmore{border-style:solid}
:host([theme=carbon]) .zbfact small{letter-spacing:.05em}
:host([theme=carbon]) .mrow.on{background:color-mix(in srgb,var(--teal) 12%,var(--c-raise));border-color:color-mix(in srgb,var(--teal) 42%,transparent)}
:host([theme=carbon]) .mrow.open{background:color-mix(in srgb,var(--rose) 13%,var(--c-raise));border-color:color-mix(in srgb,var(--rose) 45%,transparent)}
:host([theme=carbon]) .mrow.zbw{background:color-mix(in srgb,var(--amber) 12%,var(--c-raise));border-color:color-mix(in srgb,var(--amber) 42%,transparent)}
:host([theme=carbon]) .ibtn.big{background:linear-gradient(135deg,#ec4899,#8b5cf6);border-color:transparent} /* the main play button keeps its color (its icon is white) */
:host([theme=carbon]) .ibtn.on{background:color-mix(in srgb,var(--teal) 16%,var(--c-raise));border-color:color-mix(in srgb,var(--teal) 45%,transparent)}
:host([theme=carbon]) .zbgo,:host([theme=carbon][look=light]) .zbgo{color:var(--blue);background:var(--c-raise);border-color:transparent;box-shadow:var(--c-raise-sh)}
:host([theme=carbon]) .zbgo span{color:var(--mu);font-weight:500}
/* counters: a dark red circle */
:host([theme=carbon]) .ch .pill.cnt,:host([theme=carbon]) .alsec i{display:grid;place-items:center;min-width:24px;height:24px;padding:0 6px;border-radius:999px;color:#f08b82;background:color-mix(in srgb,var(--rose) 28%,var(--card));border:0;font-size:12px}
:host([theme=carbon]) .acard .alsec i{min-width:18px;height:18px;font-size:10px;padding:0 4px;line-height:1}
:host([theme=carbon][look=light]) :is(.ch .pill.cnt,.alsec i){color:#b42318;background:color-mix(in srgb,var(--rose) 16%,var(--card))}
/* ring gauges: thick, on a matte track, with a glow in the ring's own color */
:host([theme=carbon]) .ring::before{content:'';position:absolute;top:13px;left:50%;width:58px;height:58px;margin-left:-29px;border-radius:50%;background:var(--c-raise);box-shadow:var(--c-raise-sh);pointer-events:none} /* a raised disc inside the ring (84 px rings) */
:host([theme=carbon]) .r4 .ring::before{top:10.5px;width:47px;height:47px;margin-left:-23.5px} /* Home Lab's 68 px rings */
:host([theme=carbon]) .ring svg{position:relative}
:host([theme=carbon]) .rb{stroke:var(--c-track);stroke-width:8;filter:drop-shadow(.8px 0 0 rgba(255,255,255,.13)) drop-shadow(-2.5px 0 3px rgba(0,0,0,.75))} /* the track: a raised band, lit from above (the ring's SVG is turned a quarter, so x here is up / down on screen) */
:host([theme=carbon][look=light]) .rb{filter:drop-shadow(.6px 0 0 rgba(255,255,255,.95)) drop-shadow(-1.5px 0 2px rgba(20,22,28,.25))}
:host([theme=carbon]) .rf{stroke-width:8;filter:drop-shadow(0 0 3px currentColor) drop-shadow(0 0 7px color-mix(in srgb,currentColor 45%,transparent))}
:host([theme=carbon][look=light]) .rf{filter:drop-shadow(0 0 3px color-mix(in srgb,currentColor 45%,transparent))}
:host([theme=carbon]) #lab .r4 .ring:nth-child(1) .rf{stroke:var(--green)!important;color:var(--green)}
:host([theme=carbon]) #lab .r4 .ring:nth-child(2) .rf{stroke:var(--violet)!important;color:var(--violet)}
:host([theme=carbon]) #lab .r4 .ring:nth-child(3) .rf{stroke:#45b3bd!important;color:#45b3bd}
:host([theme=carbon]) #lab .r4 .ring:nth-child(4) .rf{stroke:#ff7a3d!important;color:#ff7a3d}
:host([theme=carbon][look=light]) #lab .r4 .ring:nth-child(3) .rf{stroke:#1f8f99!important;color:#1f8f99}
:host([theme=carbon][look=light]) #lab .r4 .ring:nth-child(4) .rf{stroke:#e5622c!important;color:#e5622c}
:host([theme=carbon]) .rf[style*="--zb-ok,"]{color:var(--zb-ok)}:host([theme=carbon]) .rf[style*="--zb-ok2"]{color:var(--zb-ok2)}
:host([theme=carbon]) .rf[style*="--zb-warn"]{color:var(--zb-warn)}:host([theme=carbon]) .rf[style*="--zb-bad"]{color:var(--zb-bad)}
:host([theme=carbon]) #zigbee .rings .ring:nth-child(3) .rf[style*="--zb-ok,"]{stroke:var(--amber)!important;color:var(--amber)} /* Healthy: amber, as in the style's design */
/* the 3D view: a graphite backdrop (lighter by day, as in the classic look) instead of the blue sky */
:host([theme=carbon]) .viewport{background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,#30333b calc(var(--day)*100%),#17181c) 0%,#0e0f12 70%);border-color:rgba(255,255,255,.06)}
/* the pop-ups (sheets, the room panel, its pinned header, the toast): the same matte surface */
:host([theme=carbon]) .sheet{background:var(--sheet);border-color:var(--line);box-shadow:var(--c-card-sh),0 30px 80px -20px rgba(0,0,0,.8)}
:host([theme=carbon]) .drawer,:host([theme=carbon][look=light]) .viewport .drawer{background:rgb(var(--s2));border-color:var(--line);backdrop-filter:none;-webkit-backdrop-filter:none}
:host([theme=carbon]) .drawer .dh,:host([theme=carbon][look=light]) .viewport .drawer .dh{background:rgb(var(--s2));backdrop-filter:none;-webkit-backdrop-filter:none}
:host([theme=carbon]) .toast{background:var(--sheet);color:var(--tx);border-color:var(--line)}
/* the 3D view keeps a dark picture: in the light version it takes the dark version's colors */
:host([theme=carbon][look=light]) :is(.viewport,.cam){--ink:255,255,255;--s1:28,29,34;--s2:31,32,38;--s3:35,36,41;--hi:#fff;--tx:#f4f5f7;--mu:#8e929b;--line:rgba(255,255,255,.065);--panel2:rgba(255,255,255,.035);--teal:#45bf6c;--green:#45bf6c;--amber:#f7a43b;--rose:#e8594a;--violet:#6973ec;--blue:#4fa3d9;--c-raise:#232429;--c-raise-sh:inset 0 1px 0 rgba(255,255,255,.075),0 6px 12px -6px rgba(0,0,0,.75)}
:host([theme=carbon][look=light]) .viewport .drawer{--ink:20,22,28;--s1:246,247,249;--s2:246,247,249;--s3:246,247,249;--hi:#0e0f12;--tx:#1b1d22;--mu:#6a6e78;--line:rgba(20,22,28,.085);--panel2:rgba(20,22,28,.035);--teal:#1f9a4a;--green:#1f9a4a;--amber:#c47a12;--rose:#d0402f;--violet:#4f55db;--blue:#2675b0;--c-raise:#eeeff2;--c-raise-sh:inset 0 1px 0 rgba(255,255,255,.95),0 4px 10px -6px rgba(20,22,28,.35)}
/* Winter theme (`theme: winter`), in a dark and a light version (`appearance` picks which, as for the classic look;
   the light one, `wtone`, is a frosted steel-blue sky with white text, so it builds on the dark look's styles):
   icy frosted glass, cyan accents, frost in the cards' four corners (the owner's artwork, as WebP pictures) (painted as extra background layers, so the
   Christmas decorations' ::before / ::after stay free: with both on, Christmas keeps the top and the frost the bottom
   corners). Only the look changes: the open tab, the status colors and the battery thresholds work as in the classic look. */
:host([theme=winter]){--bg:#08182a;--panel:rgba(22,46,70,.5);--panel2:rgba(190,225,255,.05);--line:rgba(190,225,255,.14);--tx:#e8f2fb;--mu:#8fa8c0;--ink:225,240,255;--s1:10,26,42;--s2:13,31,49;--s3:17,38,58;--hi:#fff;--sheet:#0f2639;
  --teal:#5fd8ee;--green:#5eead4;--amber:#fbbf24;--rose:#fb7185;--violet:#b4b4fb;--blue:#7cc4fa;
  --zb-ok:#5fd8ee;--zb-ok2:#b4b4fb;--zb-warn:#fbbf24;--zb-bad:#fb7185;--bt-ok:#2dd4bf;--bt-mid:#fbbf24;--bt-low:#f43f5e;
  --w-rim:rgba(200,232,255,.22);
  --w-fb:none;
  --w-ft:none;
  --w-snow:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cg fill='%23fff'%3E%3Ccircle cx='249' cy='246' r='0.6' fill-opacity='0.15'/%3E%3Ccircle cx='217' cy='191' r='1.2' fill-opacity='0.22'/%3E%3Ccircle cx='158' cy='158' r='1.1' fill-opacity='0.17'/%3E%3Ccircle cx='112' cy='102' r='1.2' fill-opacity='0.45'/%3E%3Ccircle cx='247' cy='141' r='0.9' fill-opacity='0.21'/%3E%3Ccircle cx='9' cy='7' r='1.0' fill-opacity='0.23'/%3E%3Ccircle cx='99' cy='232' r='1.0' fill-opacity='0.30'/%3E%3Ccircle cx='61' cy='6' r='0.8' fill-opacity='0.17'/%3E%3Ccircle cx='133' cy='260' r='1.2' fill-opacity='0.18'/%3E%3Ccircle cx='232' cy='207' r='1.2' fill-opacity='0.42'/%3E%3Ccircle cx='198' cy='205' r='0.9' fill-opacity='0.44'/%3E%3Ccircle cx='250' cy='42' r='1.3' fill-opacity='0.36'/%3E%3Ccircle cx='120' cy='138' r='1.0' fill-opacity='0.43'/%3E%3Ccircle cx='130' cy='216' r='0.9' fill-opacity='0.41'/%3E%3Ccircle cx='234' cy='120' r='1.1' fill-opacity='0.42'/%3E%3Ccircle cx='188' cy='127' r='0.7' fill-opacity='0.23'/%3E%3Ccircle cx='182' cy='43' r='1.4' fill-opacity='0.21'/%3E%3Ccircle cx='237' cy='80' r='1.5' fill-opacity='0.35'/%3E%3Ccircle cx='131' cy='135' r='1.2' fill-opacity='0.31'/%3E%3Ccircle cx='81' cy='54' r='1.0' fill-opacity='0.43'/%3E%3Ccircle cx='162' cy='20' r='1.3' fill-opacity='0.36'/%3E%3Ccircle cx='236' cy='50' r='1.2' fill-opacity='0.14'/%3E%3C/g%3E%3C/svg%3E")}
:host([theme=winter][wtone]){--bg:#3d5a73;--panel:rgba(150,190,220,.16);--panel2:rgba(255,255,255,.07);--line:rgba(255,255,255,.22);--tx:#fff;--mu:#cbdbe8;--ink:255,255,255;--s1:62,90,114;--s2:62,90,114;--s3:70,99,124;--hi:#fff;--sheet:#3e5b74;
  --teal:#86f0f4;--green:#7ef0b0;--amber:#fde047;--rose:#ffa3b1;--violet:#d4c8ff;--blue:#bfdbfe;
  --zb-ok:#86f0f4;--zb-ok2:#cfc6ff;--zb-warn:#fde047;--zb-bad:#ff6b85;--bt-ok:#5eea9a;--bt-mid:#facc15;--bt-low:#f43f5e;
  --w-rim:rgba(255,255,255,.38)}
/* the page: a night sky with a faint aurora and snow (dark), frosted blue-grey haze (light) */
:host([theme=winter]) .app:not(.solo),:host([theme=winter]) .sbpage{background:var(--w-snow) 0 0/260px 260px,radial-gradient(900px 520px at 50% -12%,rgba(56,189,248,.2),transparent 62%),radial-gradient(700px 520px at 100% 35%,rgba(45,212,191,.1),transparent 60%),radial-gradient(800px 620px at 0% 100%,rgba(37,78,140,.34),transparent 62%),var(--bg)}
:host([theme=winter][wtone]) .app:not(.solo),:host([theme=winter][wtone]) .sbpage{background:var(--w-snow) 0 0/260px 260px,radial-gradient(520px 360px at 100% 0%,rgba(190,222,242,.32),transparent 70%),radial-gradient(700px 520px at 0% 40%,rgba(18,40,62,.35),transparent 65%),radial-gradient(600px 300px at 20% 0%,rgba(200,228,246,.16),transparent 70%),radial-gradient(900px 600px at 100% 100%,rgba(160,196,220,.24),transparent 65%),linear-gradient(180deg,#44627c 0%,#3b5870 45%,#557590 100%)}
:host([theme=winter]) .a1{background:#0ea5e9}:host([theme=winter]) .a2{background:#14b8a6}:host([theme=winter]) .a3{background:#1e40af}
:host([theme=winter]) .aurora{opacity:.2}:host([theme=winter][wtone]) .aurora{display:none}
/* the header: plain white clock; white on the frosted sky in the light version too */
:host([theme=winter]) .clock #time{background:none;color:#fff;-webkit-text-fill-color:currentColor}
:host([theme=winter][wtone]) :is(.greet,.clock .date){text-shadow:0 1px 10px rgba(15,40,70,.25)}
:host([theme=winter][wtone]) .clock #time{background:linear-gradient(90deg,#fff 55%,#bfeaff);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 6px rgba(15,40,70,.25))}
:host([theme=winter]) .chip{background:rgba(30,58,86,.48);border-color:var(--w-rim);box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
:host([theme=winter][wtone]) .chip{background:rgba(255,255,255,.11);box-shadow:inset 0 0 10px rgba(255,255,255,.12),0 6px 16px -12px rgba(20,50,80,.5)}
:host([theme=winter]) .chip.warn{background:color-mix(in srgb,var(--rose) 18%,transparent);border-color:color-mix(in srgb,var(--rose) 50%,transparent)}
:host([theme=winter]) .person{background:linear-gradient(135deg,#38bdf8,#a5b4fc);border-color:rgba(220,240,255,.75)}
:host([theme=winter]) .person i{border-color:var(--bg)}
/* the cards: frosted glass with an icy rim and frost in the corners */
:host([theme=winter]) .card{background:var(--w-fb),var(--w-ft),var(--panel);border:1px solid var(--w-rim);border-radius:22px;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 0 26px rgba(150,205,255,.07),0 22px 44px -24px rgba(0,0,0,.75)}
:host([theme=winter][xmas]) .card{background:var(--w-fb),var(--panel)}
:host([theme=winter][wtone]) .card{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 0 34px rgba(255,255,255,.1),0 16px 32px -20px rgba(20,50,80,.55)}
:host([theme=winter]) .ch>ha-icon{--mdc-icon-size:20px;padding:8px;border-radius:12px;color:var(--teal);background:color-mix(in srgb,var(--teal) 9%,rgba(var(--ink),.04));border:1px solid color-mix(in srgb,var(--teal) 26%,transparent)}
:host([theme=winter][wtone]) .ch>ha-icon{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.3)}
:host([theme=winter]) .acard .ch>ha-icon{color:var(--rose)}
:host([theme=winter]) .title>ha-icon{color:var(--teal);background:color-mix(in srgb,var(--teal) 12%,rgba(var(--ink),.05));border:1px solid color-mix(in srgb,var(--teal) 40%,transparent);box-shadow:0 0 18px -6px color-mix(in srgb,var(--teal) 60%,transparent)}
:host([theme=winter][wtone]) .title>ha-icon{color:#e0fbff;background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.4);box-shadow:0 0 16px -6px rgba(255,255,255,.6)}
:host([theme=winter]) .ch h3{font-size:16px;font-weight:600}
/* status pills in ice (the green "Online" turns cyan), counters as round red badges */
:host([theme=winter]) .pill[style*="#34d399"]{--c:var(--teal)!important}
:host([theme=winter]) .ch .pill.cnt,:host([theme=winter]) .alsec i{display:grid;place-items:center;min-width:24px;height:24px;padding:0 6px;border-radius:999px;border:0;font-size:12px;color:#fda4af;background:rgba(225,29,72,.32)}
:host([theme=winter]) .acard .alsec i{min-width:17px;height:17px;font-size:10px;padding:0 4px;line-height:1}
:host([theme=winter][wtone]) :is(.ch .pill.cnt,.alsec i){color:#ffe1e5;background:rgba(232,93,108,.55)}
/* the tab bar: frosted; the open tab in ice; a tab with something running only glows (as in the classic look) */
:host([theme=winter]) .tabs{background:rgba(18,40,62,.55);border-color:var(--w-rim);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 14px 30px -18px rgba(0,0,0,.7)}
:host([theme=winter][wtone]) .tabs{background:rgba(255,255,255,.1);box-shadow:inset 0 0 14px rgba(255,255,255,.1),0 12px 26px -18px rgba(20,50,80,.55)}
:host([theme=winter]) .tb.on{color:var(--teal);--gc:var(--teal)}
:host([theme=winter]) .tb.on::before{background:color-mix(in srgb,var(--teal) 17%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--teal) 55%,transparent),0 0 14px -4px color-mix(in srgb,var(--teal) 55%,transparent)}
:host([theme=winter][wtone]) .tb.on{color:#e0fbff;--gc:#e0fbff}:host([theme=winter][wtone]) .tb.on::before{background:rgba(126,234,252,.24)}
:host([theme=winter]) .tb.on ha-icon{color:inherit}
:host([theme=winter][wtone]) .tb{color:#eef4f9}
:host([theme=winter]) .seg{background:rgba(0,0,0,.18)}
:host([theme=winter][wtone]) .seg{background:rgba(0,0,0,.14)}
:host([theme=winter]) .seg button.on{background:rgba(var(--ink),.1);color:var(--hi)}
:host([theme=winter][wtone]) .seg button.on{background:rgba(255,255,255,.16)}
/* rows and tiles: their frost comes from --panel2 / --line; status rows keep their classic tint (light version: neutral frost,
   the colored outline and words still tell the state) */
:host([theme=winter][wtone]) :is(.lrow,.mrow){background:rgba(255,255,255,.07)!important}
:host([theme=winter][wtone]) .lrow.on.tint{background:linear-gradient(100deg,color-mix(in srgb,var(--lc) 34%,transparent),color-mix(in srgb,var(--lc) 7%,transparent)),rgba(255,255,255,.07)!important}
:host([theme=winter]) .vm{border:1px solid var(--line)}
:host([theme=winter]) .vmmore{border-style:solid;background:var(--panel2)}
:host([theme=winter]) .ibtn.on{background:color-mix(in srgb,var(--teal) 18%,transparent);border-color:color-mix(in srgb,var(--teal) 50%,transparent);color:var(--teal)}
/* Home Lab: one winter color per gauge */
:host([theme=winter]) #lab .r4 .ring:nth-child(1) .rf{stroke:var(--teal)!important}
:host([theme=winter]) #lab .r4 .ring:nth-child(2) .rf{stroke:var(--zb-ok2)!important}
:host([theme=winter]) #lab .r4 .ring:nth-child(3) .rf{stroke:#5cc8f5!important}
:host([theme=winter]) #lab .r4 .ring:nth-child(4) .rf{stroke:#fb8f6f!important}
:host([theme=winter]) .rb{stroke:rgba(var(--ink),.1)}
/* Zigbee: the button to open it in ice */
:host([theme=winter]) .zbgo{color:var(--teal);background:color-mix(in srgb,var(--teal) 12%,transparent);border-color:color-mix(in srgb,var(--teal) 45%,transparent)}
:host([theme=winter][wtone]) .zbgo{color:var(--teal);background:rgba(150,232,244,.18);border-color:rgba(150,232,244,.6)}
:host([theme=winter][wtone]) .pill{background:color-mix(in srgb,var(--c,#94a3b8) 20%,rgba(255,255,255,.05))}
:host([theme=winter][wtone]) .tlk.off{color:#ffb0b0}:host([theme=winter][wtone]) .tlk.on{color:#a6f4c5}
:host([theme=winter]) .foot{color:var(--mu);opacity:.8}
:host([theme=winter][wtone]) .foot{color:#eef4f9}
/* the pop-ups: the icy rim, frost on the sheets' bottom corners */
:host([theme=winter]) :is(.sheet,.toast){border-color:var(--w-rim)}
:host([theme=winter]) .sheet{background:var(--w-fb),var(--sheet)}
/* Frieren theme (`theme: frieren`), in a dark and a light version (`appearance` picks which, as for the classic look):
   a storybook night sky (the owner's painting) behind gold-framed cards with blue flowers in their corners (the owner's
   artwork, as WebP pictures drawn as each card's border image, so the Christmas decorations' ::before / ::after stay free),
   titles and the clock in a serif face, card and tab icons in eight-pointed badges. Dark: navy cards. Light: parchment
   cards, and see-through sky cards for the pictures (Online / Offline, Zigbee and its map, cameras, music, the car).
   Only the look changes: the open tab, the status colors and the battery thresholds work as in the classic look. */
:host([theme=frieren]){--bg:#0b1429;--panel:#151e37;--card:#151e37;--panel2:rgba(232,210,160,.05);--line:rgba(201,170,110,.3);--tx:#efe6d2;--mu:#a9a28f;--ink:239,230,210;--s1:16,23,42;--s2:20,28,50;--s3:24,33,58;--hi:#fbf4e4;--sheet:#151e37;
  --teal:#4fd1b5;--green:#45c486;--amber:#e3b443;--rose:#e0667a;--violet:#9d95ec;--blue:#86a9e0;
  --zb-ok:#4fd1b5;--zb-ok2:#9d95ec;--zb-warn:#e3b443;--zb-bad:#e0667a;--bt-ok:#3fc58c;--bt-mid:#e3b443;--bt-low:#e06464;
  --fz-row:#1b2543;--fz-gold:#b99a63;--fz-gold2:rgba(201,170,110,.42);--fz-title:#ecd7a8;--fz-icon:#7f9cc2;--fz-pct:#e0b65a;
  --fz-serif:'Marcellus','Cinzel','Palatino Linotype','Book Antiqua',Georgia,serif;
  --fz-f-plain:none;
  --fz-f-trbl:none;
  --fz-f-br:none;
  --fz-f-bl:none;
  --fz-sky:none;
  --fz-b-teal:none;
  --fz-b-wine:none;
  --fz-b-slate:none;
  --fz-row-f:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect x='.7' y='.7' width='46.6' height='46.6' rx='8' fill='none' stroke='%239c8058' stroke-width='1.2'/%3E%3Crect x='4.6' y='4.6' width='38.8' height='38.8' rx='3' fill='none' stroke='%233c4c6c' stroke-width='0.9'/%3E%3Cg stroke='%239c8058'%3E%3Cg transform='' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 0) scale(-1 1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(0 48) scale(1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 48) scale(-1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  --fz-btn-f:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect x='.7' y='.7' width='46.6' height='46.6' rx='8' fill='none' stroke='%23c9a66b' stroke-width='2.2'/%3E%3Crect x='4.6' y='4.6' width='38.8' height='38.8' rx='3' fill='none' stroke='%237a6442' stroke-width='0.8'/%3E%3Cg stroke='%23c9a66b'%3E%3Cg transform='' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 0) scale(-1 1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(0 48) scale(1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 48) scale(-1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  --fz-night:none;
  --fz-hf:none;
  --fz-zring:none;
  --fz-tile:none;
  --fz-stars:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cg fill='%23fff3d6'%3E%3Ccircle cx='17' cy='31' r='.8' opacity='.7'/%3E%3Ccircle cx='96' cy='12' r='.6' opacity='.5'/%3E%3Ccircle cx='151' cy='64' r='1' opacity='.65'/%3E%3Ccircle cx='211' cy='22' r='.7' opacity='.45'/%3E%3Ccircle cx='58' cy='118' r='.6' opacity='.4'/%3E%3Ccircle cx='190' cy='140' r='.9' opacity='.55'/%3E%3Ccircle cx='121' cy='181' r='.6' opacity='.35'/%3E%3Ccircle cx='31' cy='212' r='1' opacity='.5'/%3E%3Ccircle cx='228' cy='219' r='.6' opacity='.4'/%3E%3Ccircle cx='86' cy='71' r='.5' opacity='.35'/%3E%3C/g%3E%3C/svg%3E");
  --fz-grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012 .02' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .38 0 0 0 0 .22 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
:host([theme=frieren][look=light]){--bg:#4a6b7c;--panel:#f2e8d3;--card:#f2e8d3;--panel2:rgba(120,90,50,.06);--line:rgba(150,118,70,.36);--tx:#3a2e22;--mu:#7b6b56;--ink:70,52,30;--s1:243,234,214;--s2:243,234,214;--s3:243,234,214;--hi:#2d2318;--sheet:#f4ecda;
  --teal:#2b8a7c;--green:#3b8a5c;--amber:#a9791f;--rose:#a3404f;--violet:#6a60c0;--blue:#4a72b0;
  --zb-ok:#2fb39b;--zb-ok2:#8b84e0;--zb-warn:#e0b040;--zb-bad:#d85c6c;--bt-ok:#5ccdb0;--bt-mid:#d3a73a;--bt-low:#e0686a;
  --fz-row:#f8f2e3;--fz-row-f:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect x='.7' y='.7' width='46.6' height='46.6' rx='8' fill='none' stroke='%23b39469' stroke-width='1.2'/%3E%3Crect x='4.6' y='4.6' width='38.8' height='38.8' rx='3' fill='none' stroke='%23d9c6a2' stroke-width='0.9'/%3E%3Cg stroke='%23b39469'%3E%3Cg transform='' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 0) scale(-1 1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(0 48) scale(1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 48) scale(-1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");--fz-btn-f:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect x='.7' y='.7' width='46.6' height='46.6' rx='8' fill='none' stroke='%23b08a55' stroke-width='2.2'/%3E%3Crect x='4.6' y='4.6' width='38.8' height='38.8' rx='3' fill='none' stroke='%23d2bb90' stroke-width='0.8'/%3E%3Cg stroke='%23b08a55'%3E%3Cg transform='' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 0) scale(-1 1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(0 48) scale(1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 48) scale(-1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");--fz-gold:#b09168;--fz-gold2:rgba(160,128,80,.4);--fz-title:#4a3926;--fz-icon:#3f5b76;--fz-pct:var(--tx)}
/* the sky's own words (the header, the see-through cards in the light version): cream on the night sky */
:host([theme=frieren][look=light]) :is(.top,.foot,#devlog,#zigbee,#zbmap,#cams,#music,#vehicle){--panel2:rgba(255,248,230,.08);--line:rgba(240,225,190,.34);--tx:#f6eedc;--mu:#d3dad9;--ink:255,248,232;--hi:#fffaf0;--fz-title:#f6ecd6;--fz-icon:#e8eef2;--fz-pct:#fffaf0;--fz-row:rgba(30,50,70,.32);
  --teal:#7de6cf;--green:#7ee2a6;--amber:#f2cc6a;--rose:#ff9aa8;--violet:#c3bcff;--blue:#a9c6f2;color:var(--tx)}
:host([theme=frieren][look=light]) :is(#devlog,#zigbee,#zbmap,#cams,#music,#vehicle) :is(.zbacts .ubtn,.zbacts .ubtn ha-icon,.zbchip.on,.zbscan,.zbroute .rbtn,.upgo,.tlclr){color:var(--teal)}
/* …and parchment again for what sits on a sky card */
:host([theme=frieren][look=light]) :is(.zbfact,.zbgo,.seg button.on){--tx:#3a2e22;--mu:#7b6b56;--ink:70,52,30;--hi:#2d2318;--teal:#2b8a7c;--amber:#a9791f;--rose:#a3404f;--line:rgba(150,118,70,.36);color:var(--tx)}
/* the page: the painted sky at the top, the night below it; the dark version darkens it and adds stars */
/* the owner's night sky: constellations and clouds at the top, the Milky Way below, fading into deep navy */
:host([theme=frieren]) .app:not(.solo),:host([theme=frieren]) .sbpage{background:var(--fz-night) top center/max(100%,560px) auto no-repeat,#0e1124}
:host([theme=frieren][look=light]) .app:not(.solo),:host([theme=frieren][look=light]) .sbpage{background:var(--fz-sky) top center/max(100%,560px) auto no-repeat,radial-gradient(700px 400px at 10% 55%,rgba(220,235,225,.22),transparent 65%),radial-gradient(700px 420px at 95% 80%,rgba(220,235,225,.18),transparent 65%),linear-gradient(180deg,#6f939a 0,#5f8590 min(900px,45%),#4a6d7d 75%,#3f6274 100%)}
:host([theme=frieren]) .aurora{display:none}
/* the header: serif clock, cream words, chips of dark glass */
:host([theme=frieren]) .clock #time{font-family:var(--fz-serif);font-weight:400;letter-spacing:-.5px;background:none;color:#f6ecd6;-webkit-text-fill-color:currentColor;text-shadow:0 2px 12px rgba(5,10,25,.45)}
:host([theme=frieren]) :is(.greet,.clock .date){color:#f1e8d4;text-shadow:0 1px 8px rgba(5,10,25,.5)}
:host([theme=frieren]) .chip{color:#f6eedc;background:rgba(22,36,60,.5);border-color:rgba(240,225,190,.34);box-shadow:inset 0 1px 0 rgba(255,250,235,.08)}
:host([theme=frieren]) .chip.big span{color:#d3dad9}
:host([theme=frieren]) .chip.warn{background:color-mix(in srgb,var(--rose) 24%,rgba(22,36,60,.5));border-color:color-mix(in srgb,var(--rose) 55%,transparent)}
:host([theme=frieren]) .person{background:linear-gradient(135deg,#3f6f8a,#c9a96e);border-color:#e9d9b4}
:host([theme=frieren]) .person i{border-color:#1d3247}
:host([theme=frieren]) .foot{color:#efe6d2;opacity:.75}
/* the cards: framed in gold (the frame and its flowers are the card's border image, hanging a little over its edge) */
:host([theme=frieren]) .card{background:linear-gradient(180deg,rgba(255,255,255,.025),transparent 40%),var(--card);border:1px solid transparent;border-radius:6px;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:0 14px 26px -12px rgba(3,8,20,.75);
  border-image:var(--fz-f-plain) 105 111 105 111/52.5px 55.5px 52.5px 55.5px/8px stretch}
:host([theme=frieren][look=light]) .card{background:radial-gradient(120% 90% at 50% 40%,transparent 55%,rgba(150,115,60,.13)),var(--fz-grain),var(--card);box-shadow:0 14px 24px -12px rgba(10,22,35,.7)}
:host([theme=frieren][look=light]) :is(#devlog,#zigbee,#zbmap,#cams,#music,#vehicle){background:linear-gradient(180deg,rgba(70,104,126,.5),rgba(44,72,96,.58));backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
/* which corners have flowers: the System tab as in the artwork; other cards take turns */
:host([theme=frieren]) .tgrid>.card:nth-child(4n+1),:host([theme=frieren]) :is(.acard,#lab){border-image:var(--fz-f-trbl) 190 198 192 198/95px 99px 96px 99px/8px stretch}
:host([theme=frieren]) .tgrid>.card:nth-child(4n+2),:host([theme=frieren]) #devlog{border-image:var(--fz-f-br) 105 198 192 111/52.5px 99px 96px 55.5px/8px stretch}
:host([theme=frieren]) .tgrid>.card:nth-child(4n+3),:host([theme=frieren]) #zigbee{border-image:var(--fz-f-plain) 105 111 105 111/52.5px 55.5px 52.5px 55.5px/8px stretch}
:host([theme=frieren]) .tgrid>.card:nth-child(4n),:host([theme=frieren]) #devices{border-image:var(--fz-f-bl) 105 111 192 198/52.5px 55.5px 96px 99px/8px stretch}
/* card titles: serif, the icon in an eight-pointed badge (wine red for Needs Attention) */
:host([theme=frieren]) .ch h3{font-family:var(--fz-serif);font-size:19px;font-weight:400;letter-spacing:.2px;color:var(--fz-title);-webkit-text-stroke:.3px currentColor}
:host([theme=frieren]) .ch>ha-icon{--mdc-icon-size:19px;flex:none;width:45px;height:45px;padding:0;margin-block:-6px;margin-inline:-4px 0;border:0;border-radius:0;display:grid;place-items:center;color:#7ff0d4;background:var(--fz-b-teal) center/contain no-repeat;filter:drop-shadow(0 2px 3px rgba(40,25,5,.25))}
:host([theme=frieren]) .acard .ch>ha-icon{color:#f6dfe3;background-image:var(--fz-b-wine)}
:host([theme=frieren]) .title>ha-icon{--mdc-icon-size:22px;flex:none;width:52px;height:52px;padding:0;margin:-6px -4px -6px -6px;border:0;border-radius:0;box-shadow:none;display:grid;place-items:center;color:#7ff0d4;background:var(--fz-b-teal) center/contain no-repeat;filter:drop-shadow(0 2px 4px rgba(40,25,5,.3))}
/* counters: round wine-red badges; status pills: filled in their color */
:host([theme=frieren]) .ch .pill.cnt,:host([theme=frieren]) .alsec i{display:grid;place-items:center;min-width:26px;height:26px;padding:0 7px;border-radius:999px;font-size:12.5px;font-weight:700;color:#fff;background:radial-gradient(circle at 50% 35%,#b7566a,#8a3346);border:0;box-shadow:0 0 0 2px rgba(240,190,200,.55),0 2px 5px rgba(60,10,20,.35)}
:host([theme=frieren]) .acard .alsec i{color:#fff;min-width:17px;height:17px;padding:0 4px;font-size:10px;font-weight:600;line-height:1;box-shadow:0 0 0 1px rgba(240,190,200,.5),0 1px 3px rgba(60,10,20,.3)}
:host([theme=frieren]) .alsec{color:var(--mu);letter-spacing:1px}
:host([theme=frieren]) .pill:not(.cnt){padding:4px 11px;color:var(--c,#cbd5e1);background:color-mix(in srgb,var(--c,#94a3b8) 18%,transparent);border:1px solid color-mix(in srgb,var(--c,#94a3b8) 55%,transparent)}
:host([theme=frieren][look=light]) .pill:not(.cnt){color:#fff;background:color-mix(in srgb,var(--c,#94a3b8) 62%,#2c4a3c);border-color:color-mix(in srgb,var(--c,#94a3b8) 70%,#fff)}
:host([theme=frieren]) .pill[style*="#34d399"]{--c:#3fae7c!important}
/* the tab bar: a framed strip, each tab's icon in a slate badge; the open tab sits on a raised square without its badge */
:host([theme=frieren]) .tabs{background:linear-gradient(180deg,rgba(255,255,255,.03),transparent),var(--card);border:1px solid transparent;border-radius:6px;border-image:var(--fz-hf) 42/21px/1px stretch;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:0 12px 24px -12px rgba(3,8,20,.75);padding:8px}
:host([theme=frieren][look=light]) .tabs{background:var(--fz-grain),var(--card)}
:host([theme=frieren]) .tb{color:var(--tx);border-radius:8px}
:host([theme=frieren]) .tb .ti{width:38px;height:38px;flex:none;background:var(--fz-b-slate) center/contain no-repeat;filter:drop-shadow(0 2px 2px rgba(40,25,5,.25));transition:transform .2s cubic-bezier(.2,.8,.2,1),background-image .25s,filter .25s}
:host([theme=frieren]) .tb ha-icon{--mdc-icon-size:18px;color:#efe2bf}
:host([theme=frieren]) .tb.on{color:var(--hi);--gc:#fff6dc}
:host([theme=frieren]) .tb.on::before{background:color-mix(in srgb,var(--fz-gold) 16%,transparent);box-shadow:inset 0 0 0 1px var(--fz-gold2),inset 0 1px 0 rgba(255,250,235,.25),0 2px 6px -3px rgba(40,25,5,.5)}
:host([theme=frieren]:not([look=light])) .tb.on::before{background:#243154}
:host([theme=frieren]) .tb.on .ti{background-image:var(--fz-b-teal);filter:drop-shadow(0 0 5px rgba(230,200,130,.55))}
:host([theme=frieren]) .tb.on ha-icon{color:#fff6dc}
:host([theme=frieren]) .tb.glow .ti ha-icon{filter:drop-shadow(0 0 4px color-mix(in srgb,var(--gc) var(--gl,60%),transparent))}
:host([theme=frieren]) .tb{--gc:#7de6cf}
:host([theme=frieren]) .tb.glow:not(.on) .ti ha-icon{color:var(--gc)}
:host([theme=frieren]) .tb.glow:not(.on) .tl{color:var(--tx)}
:host([theme=frieren]) .tb .bd{inset-inline-end:-7px;color:#fff;background:radial-gradient(circle at 50% 35%,#b7566a,#8a3346);box-shadow:0 0 0 1.5px rgba(240,190,200,.6)}
:host([theme=frieren]) .tb .bd:not(.warn){background:#5c7488}
:host([theme=frieren]:not([tabbadge=bottom])) .tb .bd{top:-5px}:host([theme=frieren][tabbadge=bottom]) .tb .bd{bottom:-5px} /* tab_badge still picks the corner */
@media (hover:hover){:host([theme=frieren]) .tb:not(.on):hover{background:color-mix(in srgb,var(--fz-gold) 9%,transparent)}}
/* rows and tiles: framed in a fine double gold line */
:host([theme=frieren]) :is(.mrow,.dev,.zbfact,.tlrk){background:var(--fz-row);border:1px solid transparent;border-radius:8px;border-image:var(--fz-row-f) 16/16px/0 stretch;box-shadow:0 2px 5px -3px rgba(10,15,30,.35)}
:host([theme=frieren]) .vm{background:var(--fz-row);border:1px solid var(--fz-gold2);border-radius:8px}
:host([theme=frieren]) .vmmore{background:var(--fz-row);border:1px solid var(--fz-gold2);border-radius:8px;color:var(--tx)}
:host([theme=frieren]) .mrow.on{background:color-mix(in srgb,var(--teal) 14%,var(--fz-row))}
:host([theme=frieren]) .mrow.open{background:color-mix(in srgb,var(--rose) 14%,var(--fz-row))}
:host([theme=frieren]) .mrow.zbw{background:color-mix(in srgb,var(--amber) 14%,var(--fz-row))}
:host([theme=frieren]) .dev>ha-icon,:host([theme=frieren]) .alsec ha-icon{color:var(--fz-icon)}
:host([theme=frieren]) .dev em{color:var(--fz-pct);font-size:13px}
:host([theme=frieren]) .dev:has(.batt[style*=bt-ok]) em{color:var(--bt-ok)}:host([theme=frieren]) .dev:has(.batt[style*=bt-mid]) em{color:var(--bt-mid)}:host([theme=frieren]) .dev:has(.batt[style*=bt-low]) em{color:var(--bt-low)}
:host([theme=frieren][look=light]) .dev:has(.batt[style*=bt-ok]) em{color:#2c8f74}:host([theme=frieren][look=light]) .dev:has(.batt[style*=bt-mid]) em{color:#9a6f12}:host([theme=frieren][look=light]) .dev:has(.batt[style*=bt-low]) em{color:#b8323c}
:host([theme=frieren]) .batt{border-color:#b49a72;border-radius:4px}:host([theme=frieren]) .batt::after{background:#b49a72}
:host([theme=frieren]) .stats3 div{background:var(--fz-row) padding-box;border:5px solid transparent;border-radius:6px;border-image:var(--fz-tile) 20/10px/0 stretch;padding:4px 2px}
:host([theme=frieren]) .stats3 ha-icon{color:#8a6a45}:host([theme=frieren]:not([look=light])) .stats3 ha-icon{color:#d4b386}
:host([theme=frieren]) .ibtn.on{background:color-mix(in srgb,var(--teal) 18%,transparent);border-color:color-mix(in srgb,var(--teal) 50%,transparent)}
/* the segmented switches: a dark track, the chosen one in parchment (light) or raised navy (dark) */
:host([theme=frieren]) .seg{background:rgba(5,10,25,.3);border-color:var(--fz-gold2)}
:host([theme=frieren]) .seg button.on{color:var(--tx);background:#243154;box-shadow:inset 0 0 0 1px var(--fz-gold2)}
:host([theme=frieren][look=light]) .seg{background:rgba(20,35,55,.35)}
:host([theme=frieren][look=light]) .seg button.on{background:#f4ecda;box-shadow:inset 0 0 0 1px var(--fz-gold),0 2px 6px rgba(10,20,35,.3)}
/* Home Lab: gauges in a gold rim, the track in the gauge's color seen through, the value as a square-ended band
   with dark edges, a fine line of the same color inside; a dark disc under the number */
:host([theme=frieren]) #lab .r4 .ring{--rc:#40e0cf}
:host([theme=frieren]) #lab .r4 .ring:nth-child(2){--rc:#9cc2fb}
:host([theme=frieren]) #lab .r4 .ring:nth-child(3){--rc:#f2b632}
:host([theme=frieren]) #lab .r4 .ring:nth-child(4){--rc:#ec6a6e}
:host([theme=frieren]) #lab .r4 .ring svg{border-radius:50%;background:radial-gradient(circle closest-side,#35525e 0,#223b47 68%,var(--rc) 71.5% 74.5%,rgba(10,15,20,.85) 75.5%,transparent 77%);box-shadow:inset 0 0 0 .5px #2a2116,inset 0 0 0 2.5px #d4b386,inset 0 0 0 3px #2a2116,0 0 0 .5px rgba(20,15,8,.6),0 3px 6px -2px rgba(20,15,8,.45)}
:host([theme=frieren]) #lab .r4 .rb{stroke:color-mix(in srgb,var(--rc) 32%,#1c3440);stroke-width:5.8;r:27.6px}
:host([theme=frieren]) #lab .r4 .rf{stroke:var(--rc)!important;stroke-width:5.8;r:27.6px;stroke-linecap:butt;filter:drop-shadow(0 0 .6px rgba(10,12,10,.95)) drop-shadow(0 0 .4px rgba(10,12,10,.9))}
:host([theme=frieren]) #lab .r4 .ring span{margin-top:5px}
:host([theme=frieren]) #lab .ring b{color:#f6ecd6}:host([theme=frieren]) #lab .ring b small{color:#d3dad9}
/* Zigbee: the rings in the artwork's gold compass (its picture around each ring), the band drawn in its status color */
:host([theme=frieren]) #zigbee .ring svg{width:91px;height:91px}
:host([theme=frieren]) #zigbee .ring b{height:91px}
:host([theme=frieren]) #zigbee .ring::before{content:'';position:absolute;top:-7px;left:50%;width:105px;height:105px;margin-left:-52.5px;background:var(--fz-zring) center/contain no-repeat;pointer-events:none}
:host([theme=frieren]) #zigbee .ring span{margin-top:8px}
:host([theme=frieren]) #zigbee .rb{stroke:rgba(10,20,35,.28);stroke-width:5.6}
:host([theme=frieren]) #zigbee .rf{stroke-width:5.6;stroke-linecap:butt}
:host([theme=frieren]) #zigbee .rings{row-gap:10px;padding-top:8px}
/* Zigbee: the button to open it as a parchment plaque */
:host([theme=frieren]) .zbfact small{color:#c9ab7a;font-size:10.5px;letter-spacing:.6px}:host([theme=frieren][look=light]) .zbfact small{color:#97784c}
:host([theme=frieren]) .zbfact b i{color:#c9ab7a}:host([theme=frieren][look=light]) .zbfact b i{color:#97784c}
:host([theme=frieren]) .zbgo span{color:#c9ab7a!important}:host([theme=frieren][look=light]) .zbgo span{color:#97784c!important}
:host([theme=frieren]) .zbgo{color:var(--tx);background:var(--fz-row);border:1px solid transparent;border-radius:8px;border-image:var(--fz-btn-f) 16/16px/0 stretch;box-shadow:0 3px 8px -4px rgba(10,20,35,.5);font-family:var(--fz-serif);font-weight:400;font-size:15px}
:host([theme=frieren][look=light]) :is(.zbfact,.zbgo){--fz-row:#f8f2e3;--fz-row-f:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect x='.7' y='.7' width='46.6' height='46.6' rx='8' fill='none' stroke='%23b39469' stroke-width='1.2'/%3E%3Crect x='4.6' y='4.6' width='38.8' height='38.8' rx='3' fill='none' stroke='%23d9c6a2' stroke-width='0.9'/%3E%3Cg stroke='%23b39469'%3E%3Cg transform='' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 0) scale(-1 1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(0 48) scale(1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 48) scale(-1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");--fz-btn-f:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Crect x='.7' y='.7' width='46.6' height='46.6' rx='8' fill='none' stroke='%23b08a55' stroke-width='2.2'/%3E%3Crect x='4.6' y='4.6' width='38.8' height='38.8' rx='3' fill='none' stroke='%23d2bb90' stroke-width='0.8'/%3E%3Cg stroke='%23b08a55'%3E%3Cg transform='' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 0) scale(-1 1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(0 48) scale(1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3Cg transform='translate(48 48) scale(-1 -1)' fill='none' stroke-linecap='round'%3E%3Cpath d='M3.2 12.5c0-5 4-9.3 9.3-9.3' stroke-width='1.1'/%3E%3Cpath d='M5.6 9.2c-1.6-.1-2.6-1.4-2.1-2.7.4-1 1.7-1.3 2.5-.6.7.6.5 1.6-.2 1.9' stroke-width='.9'/%3E%3Cpath d='M9.2 5.6c-.1-1.6-1.4-2.6-2.7-2.1-1 .4-1.3 1.7-.6 2.5.6.7 1.6.5 1.9-.2' stroke-width='.9'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");background:#f8f2e3}
:host([theme=frieren]) .zbgo span{font-family:Inter,'Segoe UI',Roboto,system-ui,sans-serif;color:var(--mu)}
/* the Online / Offline timeline: the line in gold, the dots glowing */
:host([theme=frieren]) .tlline.split::before,:host([theme=frieren]) .tlline.list::before{background:color-mix(in srgb,var(--fz-gold) 45%,transparent)}
:host([theme=frieren]) .tld{border-color:transparent;box-shadow:0 0 0 3px color-mix(in srgb,currentColor 25%,transparent),0 0 10px currentColor}
:host([theme=frieren]) .tlr.off .tld{color:#ef6b6b;background:#ef6b6b}:host([theme=frieren]) .tlr.on .tld{color:#3ccf8e;background:#3ccf8e}
:host([theme=frieren]) .tlc.off{background:rgba(150,50,70,.28);border-color:rgba(240,110,120,.5)}
:host([theme=frieren]) .tlc.on{background:rgba(40,130,110,.28);border-color:rgba(110,220,180,.5)}
/* the pop-ups: parchment (light) or navy (dark) in a gold frame */
:host([theme=frieren]) .sheet{background:var(--sheet);border:1px solid transparent;border-radius:8px;border-image:var(--fz-f-plain) 105 111 105 111/52.5px 55.5px 52.5px 55.5px/8px stretch}
:host([theme=frieren][look=light]) .sheet{background:var(--fz-grain),var(--sheet)}
:host([theme=frieren]) .sheet .ch h3,:host([theme=frieren]) .sheet h3{font-family:var(--fz-serif);font-weight:400}
:host([theme=frieren]) .toast{background:var(--sheet);color:var(--tx);border-color:var(--fz-gold)}
:host([theme=frieren]) .drawer{border-color:var(--fz-gold2)}
/* Home Assistant theme (`theme: home-assistant`): the colors of the Home Assistant theme in use (the default one, a HACS
   theme, a seasonal or spooky one…). The card reads them (src/hatheme.js) and sets its own variables on itself (--tx, --bg,
   --card, --teal…), light or dark as that theme is; the theme's card corners, shadow, border, blur and dashboard background
   come in as --sh-ha-*, with its font. The stylesheet's fixed colors and drop shadows are repainted as the theme has them
   by the #hacss rules (hatheme.js), and a card-mod theme's ha-card rules are put on the cards by #hacm. */
:host([theme=home-assistant]) .app:not(.solo),:host([theme=home-assistant]) .sbpage{background:var(--sh-ha-page,var(--bg))}
:host([theme=home-assistant]){font-family:var(--sh-ha-font,Inter),'Segoe UI',Roboto,system-ui,sans-serif} /* the theme's font (Arabic keeps the device's Arabic font: [dir=rtl]) */
/* a tab's signal (an AC running, the car charging, something playing; the Calendar's counter) in a color of the theme's
   that is clearly not its accent (hatheme.js picks it), so a signalling tab never looks selected */
:host([theme=home-assistant]) .tb.glow[data-tab=climate]{--g:var(--sh-ha-g-climate,#22d3ee)!important}
:host([theme=home-assistant]) .tb.glow[data-tab=car]{--g:var(--sh-ha-g-car,#34d399)!important}
:host([theme=home-assistant]) .tb.glow[data-tab=media]{--g:var(--sh-ha-g-media,#f472b6)!important}
:host([theme=home-assistant]) .tb .bd.info{background:var(--sh-ha-g-info,var(--blue))}
:host([theme=home-assistant]) .aurora{display:none}
:host([theme=home-assistant]) .card{background:var(--card,var(--panel));border:var(--sh-ha-bw,1px) solid var(--sh-ha-bc,var(--line));border-radius:var(--sh-ha-radius,16px);box-shadow:var(--sh-ha-shadow,none);backdrop-filter:var(--sh-ha-blur,none);-webkit-backdrop-filter:var(--sh-ha-blur,none)}
:host([theme=home-assistant]) .card.own{--ha-card-border-radius:var(--sh-ha-radius,16px)}
:host([theme=home-assistant]) .tabs,:host([theme=home-assistant][look=light]) .tabs{background:var(--card,rgba(var(--s3),.72));border:var(--sh-ha-bw,1px) solid var(--sh-ha-bc,var(--line));border-radius:var(--sh-ha-radius,16px);box-shadow:var(--sh-ha-shadow,none)}
:host([theme=home-assistant]) .tb.on{color:var(--teal);--gc:var(--teal)}
:host([theme=home-assistant]) .tb.on::before{background:color-mix(in srgb,var(--teal) 16%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--teal) 40%,transparent)}
:host([theme=home-assistant]) .clock #time,:host([theme=home-assistant][look=light]) .clock #time{background:none;color:var(--hi);-webkit-text-fill-color:currentColor}
:host([theme=home-assistant]) .title>ha-icon,:host([theme=home-assistant][look=light]) .title>ha-icon{color:var(--teal);background:color-mix(in srgb,var(--teal) 16%,transparent);box-shadow:none}
:host([theme=home-assistant]) :is(.sheet,.toast){background:var(--sheet);color:var(--tx);border-color:var(--line)}
:host([theme=home-assistant]) .drawer{background:rgba(var(--s2),.92)}
/* the 3D view: its labels keep the 3D view's colors, in the theme's accent; the room panel over it takes the theme's */
:host([theme=home-assistant]) :is(.viewport,.cam){--teal:var(--sh-ha-accent,#2dd4bf)}
:host([theme=home-assistant][look=light]) .viewport .drawer,:host([theme=home-assistant][look=light]) .viewport .drawer .dh{--tx:var(--sh-ha-tx,#0f172a);--hi:var(--sh-ha-tx,#0f172a);--mu:var(--sh-ha-mu,#5b6478);--ink:var(--sh-ha-ink,15,23,42);--line:var(--sh-ha-line,rgba(15,23,42,.1));--s1:var(--sh-ha-s,255,255,255);--s2:var(--sh-ha-s,255,255,255);--s3:var(--sh-ha-s,255,255,255);--teal:var(--sh-ha-accent,#0d9488);background:var(--sh-ha-sheet,#fff)}
`;
