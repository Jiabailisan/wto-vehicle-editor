  function onOpenWtoVehicleEditor(_obj) {
    wtoVehicleEditorUrl.openUrl("http://{{LOCAL_ENDPOINT}}/mods/jiabailisan.vehicle-editor/panel", false, false)
  }

  function updateButtons() {
    let wikiLinkBtn = showObjById("wiki_link", hasFeature("AllowExternalLink"), this.scene)