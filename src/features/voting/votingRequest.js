// Public voting and Google OAuth must never borrow the panel session.
export function votingRequest(url = "") {
  const path = String(url).split("?")[0];
  return /^\/(?:public\/voting(?:\/|$)|voting\/|auth\/google(?:\/|$))/.test(path);
}

export function shouldEndPanelSession(config) {
  return !votingRequest(config?.url);
}
