import React from "react";

export function Icon({ name }) {
  const paths = {
    left: "m14 5-7 7 7 7", right: "m10 5 7 7-7 7", arrow: "M4 12h15m-6-6 6 6-6 6",
    edit: "m14 5 5 5 M4 20l5-1 12-12-5-5L4 14z", close: "m5 5 14 14m0-14L5 19",
    check: "m4 12 5 5L20 6", plus: "M12 5v14M5 12h14",
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

const seals = {
  5: <path d="M12 2c-2 4-6.3 8-6.3 12.2a6.3 6.3 0 0 0 12.6 0C18.3 10 14 6 12 2Zm-3.1 12c0 1.8 1.1 3.1 2.8 3.4"/>,
  10: <path d="M4 19h16M7 16c3-2 3-4 3-7s-4-4-5-1m12 8c-3-2-3-4-3-7s4-4 5-1M12 13V4"/>,
  20: <><ellipse cx="12" cy="15" rx="9" ry="4"/><ellipse cx="12" cy="15" rx="4" ry="1.5"/><path d="M12 3s-2 3-2 4a2 2 0 0 0 4 0c0-1-2-4-2-4Z"/></>,
  40: <path d="M4 12a8 8 0 0 1 16 0c-2-1.6-3.5-1.6-5 0-2-1.6-4-1.6-6 0-1.6-1.6-3.4-1.6-5 0Zm8 0v5c0 3-4 3-4 .4M12 3v1"/>,
  80: <path d="m12 3 8 3v5c0 4.5-4 7.8-8 10-4-2.2-8-5.5-8-10V6l8-3Zm-4 8.5 2.6 2.6 5-5"/>,
};

export function Shield({ count, target, seal }) {
  const fraction = Math.min(1, count / target);
  return <span aria-hidden="true" className={'shield ' + (fraction === 1 ? 'complete' : '')}
    style={{'--turn': (fraction * 360) + 'deg'}}><span className="shield-face">{seals[seal] && fraction === 1 ?
      <svg className="seal" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{seals[seal]}</svg> : <span/>}</span></span>;
}

export function Rook({ achieved }) {
  return <svg className={'rook ' + (achieved ? 'earned' : '')} aria-hidden="true" viewBox="0 0 48 48">
    <path d="M10 6h6v5h5V6h6v5h5V6h6v11l-5 5 2 12H13l2-12-5-5zM12 38h24l2 5H10z"
      strokeWidth="2.3" strokeLinejoin="round" />
  </svg>;
}

export function Mark({ item, progress }) {
  return item.target ? <Shield count={progress.count} target={item.target} seal={item.level ? item.target : undefined}/> : <Rook achieved={progress.earned}/>;
}

export function BookCover() {
  return <div className="book-art" aria-hidden="true">
    <div className="book"><b>ТЧК</b><div className="book-emblem"><Rook achieved/></div>
      <span className="book-rule"/><i className="ribbon"/></div>
  </div>;
}
