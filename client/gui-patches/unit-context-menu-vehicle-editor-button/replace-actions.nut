      isShowDragAndDropIcon
      dragAndDropIconHint = isShowDragAndDropIcon ? loc("slotbar/dragUnitHint") : null
    })
  }

  if (inMenu && !isSlaveUnit) {
    actions.append({
      actionName   = "wto_vehicle_editor"
      action       = @() wtoVehicleEditorUrl.openUrl("".concat("http://{{LOCAL_ENDPOINT}}/mods/jiabailisan.vehicle-editor/panel?vehicle=", unit.name), false, false)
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