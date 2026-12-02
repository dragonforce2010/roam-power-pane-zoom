import { Button, ButtonGroup, Menu, MenuDivider, MenuItem, Popover, Position } from "@blueprintjs/core";
import React from "react";
import type { ZoomController } from "../controller";
import type { Strings } from "../strings";
import type { Pane } from "../zoom";

export function ZoomControl({ controller, pane, t }: { controller: ZoomController; pane: Pane; t: () => Strings }) {
  const [, setVersion] = React.useState(0);
  React.useEffect(() => controller.subscribe(() => setVersion((v) => v + 1)), [controller]);
  const s = t();
  const value = controller.state[pane];
  const paused = pane === "main" && controller.pausedMain;
  const label = s[pane];
  const menu = (
    <Menu className="pzm-menu">
      <MenuDivider title={s.presets} />
      <MenuItem text={s.writing} onClick={() => controller.preset("writing")} />
      <MenuItem text={s.reading} onClick={() => controller.preset("reading")} />
      <MenuItem text={s.dense} onClick={() => controller.preset("dense")} />
      <MenuDivider />
      <MenuItem icon="reset" text={s.resetAll} onClick={() => controller.reset()} />
    </Menu>
  );
  return (
    <ButtonGroup minimal className={`pzm-control pzm-control--${pane}`}>
      <Button small icon="zoom-out" aria-label={`${label}: ${s.zoomOut}`} title={`${label}: ${s.zoomOut}`} onClick={() => controller.change(pane, -1)} />
      <Button small className={`pzm-value${value !== 100 ? " pzm-value--active" : ""}`} title={paused ? s.paused : `${label}: ${s.reset}`} aria-label={`${label} ${value}% — ${s.reset}`} onClick={() => controller.reset(pane)}>
        {paused ? "PDF" : `${value}%`}
      </Button>
      <Button small icon="zoom-in" aria-label={`${label}: ${s.zoomIn}`} title={`${label}: ${s.zoomIn}`} onClick={() => controller.change(pane, 1)} />
      <Popover content={menu} position={Position.BOTTOM_RIGHT} minimal>
        <Button small icon="caret-down" aria-label={s.presets} title={s.presets} />
      </Popover>
    </ButtonGroup>
  );
}
