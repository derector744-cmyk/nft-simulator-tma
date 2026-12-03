import { useMemo, useState } from "react";
import { NftSheet } from "./components/NftSheet";
import { Snow } from "./components/Snow";
import { TabBar } from "./components/TabBar";
import { sound } from "./lib/sound";
import { CollectionScreen } from "./screens/CollectionScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { UpgradeScreen } from "./screens/UpgradeScreen";
import { GameProvider, useGame } from "./state/GameContext";
import { ToastProvider, useToast } from "./state/ToastContext";

function Shell() {
  const game = useGame();
  const toast = useToast();

  const [tab, setTab] = useState("profile");
  const [sheet, setSheet] = useState(null);
  const [seed, setSeed] = useState(null);

  const ownedCount = useMemo(() => {
    if (!sheet) return 0;
    return game.inventory.filter((item) => item.id === sheet.id).length;
  }, [game.inventory, sheet]);

  const nav = (next) => {
    sound.click();
    setSheet(null);
    if (next !== "upgrade") setSeed(null);
    setTab(next);
  };

  const goUpgrade = (uid = null) => {
    sound.click();
    setSheet(null);
    setSeed(uid);
    setTab("upgrade");
  };

  const openNft = (nft) => {
    sound.click();
    setSheet(nft);
  };

  const handleCollect = (nft) => {
    const result = game.collect(nft.id);
    if (!result.ok) {
      toast(result.error, "error");
      return;
    }
    sound.win();
    toast(`${nft.name} в коллекции`, "success");
  };

  const handleUpgrade = (nft) => {
    const instance = game.inventory.find((item) => item.id === nft.id);
    goUpgrade(instance?.uid ?? null);
  };

  return (
    <div className="app">
      <span className="app-ambient" aria-hidden="true" />
      <Snow />

      <div className="screen" key={tab}>
        {tab === "profile" ? (
          <ProfileScreen onNav={nav} onOpenNft={openNft} />
        ) : null}
        {tab === "collection" ? <CollectionScreen onOpenNft={openNft} /> : null}
        {tab === "upgrade" ? <UpgradeScreen seed={seed} onNav={nav} /> : null}
      </div>

      <TabBar tab={tab} onChange={setTab} />

      <NftSheet
        nft={sheet}
        ownedCount={ownedCount}
        onClose={() => setSheet(null)}
        onCollect={handleCollect}
        onUpgrade={handleUpgrade}
      />
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </GameProvider>
  );
}
