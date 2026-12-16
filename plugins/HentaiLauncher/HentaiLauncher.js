// @plugin id=hentai_launcher name="HentaiLauncher" version=1.3
// @description Хентай лаунчер

function onLoad(api) {
  api.other.add({
    section: "plugins",
    title: "HentaiLauncher",
    description: "Хентай лаунчер",
    icon: "browser",
    screen: "main",
    color: 0xFFFF4081
  });
}

function screen_main(ui, api, state) {
  if (!state._init) {
    api.setState({
      _init: true,
      url: "https://lewdspot.com/hentai-2",
      logs: ""
    });
  }

  var s = api.getState();

  return ui.scaffold({
    topBar: { title: "HentaiLauncher", showBack: true },
    content: ui.webView({
      url: s.url,
      fillMaxSize: true,
      height: 0
    })
  });
}

function onUnload(api) {
  try {
    if (api.dialog) api.dialog.dismiss();
  } catch(e) {}
}