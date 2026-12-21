      isShowDragAndDropIcon
      dragAndDropIconHint = isShowDragAndDropIcon ? loc("slotbar/dragUnitHint") : null
    })
  }

  if (inMenu && !isSlaveUnit) {
    actions.append({
      actionName   = "wto_vehicle_editor"
      action       = function() {
        let encodedId = unit.name.replace("%", "%25").replace("&", "%26").replace("+", "%2B").replace("#", "%23").replace("?", "%3F").replace(" ", "%20")
        let panelUrl = "".concat("http://{{LOCAL_ENDPOINT}}/mods/jiabailisan.vehicle-editor/panel?vehicle=", encodedId)
        if (wtoVeUseEmbeddedBrowser())
          wtoVehicleEditorBrowser.open_browser_modal(panelUrl, [], panelUrl)
        else
          wtoVehicleEditorUrl.openUrl(panelUrl, false, false)
      }
      text         = loc("wto/vehicleEditor/ctxMenuTitle")
      show         = true
      disabled     = false
      icon         = "#ui/gameuiskin#slot_repair.svg"
      haveWarning  = false
      haveDiscount = false
      isLink       = false
      isObjective  = false
      iconRotation = 0
      isWarning    = false
      isShowDragAndDropIcon = false
      dragAndDropIconHint = null
    })
  }

  return actions
})