"use client";
import { useContext } from "react";
import { NSFWContext } from "../contexts/NSFWContext.tsx";
import { useStrings } from "../contexts/StringsContext.tsx";

export const PictureSwitch = () => {
  const { nsfw, toggleNsfw } = useContext(NSFWContext);
  const strings = useStrings();

  return (
    <label className="picture-switch" onClick={(e) => e.stopPropagation()}>
      <span>{strings.pictures}</span>
      <span className="picture-switch__track">
        <input type="checkbox" checked={nsfw} onChange={toggleNsfw} />
        <span className="picture-switch__thumb" />
      </span>
    </label>
  );
};
