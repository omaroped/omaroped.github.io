import React from 'react';

// A key skill word in running text. When it scrolls into view a clay line sweeps
// under it and it glows once (src/clientModules/reveal.js adds "kw-on").
export default function Key({ children }) {
  return <mark className="kw">{children}</mark>;
}

// Text with **double stars** around key words, for copy kept as plain strings.
export function withKeys(text) {
  return text.split('**').map((part, i) => (i % 2 ? <Key key={i}>{part}</Key> : part));
}
