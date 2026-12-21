  function onOpenWtoVehicleEditor(_obj) {
    let panelUrl = "http://{{LOCAL_ENDPOINT}}/mods/jiabailisan.vehicle-editor/panel"
    if (wtoVeUseEmbeddedBrowser())
      wtoVehicleEditorBrowser.open_browser_modal(panelUrl, [], panelUrl)
    else
      wtoVehicleEditorUrl.openUrl(panelUrl, false, false)
  }

  function updateButtons() {
    let wikiLinkBtn = showObjById("wiki_link", hasFeature("AllowExternalLink"), this.scene)