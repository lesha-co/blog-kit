import { BlockquoteInternal } from "./nodes/Blockquote.tsx";
import { PictureSwitch } from "./nodes/PictureSwitch.tsx";
import { useStrings } from "./contexts/StringsContext.tsx";

export function NSFWWarning() {
  const strings = useStrings();
  return (
    <BlockquoteInternal
      type="note"
      title={strings.nsfwTitle}
      collapsed={false}
      collapsible={false}
      body={
        <>
          {strings.nsfwBody.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p>{strings.nsfwHint}</p>
          <PictureSwitch />
        </>
      }
    />
  );
}
