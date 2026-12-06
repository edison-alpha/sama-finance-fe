"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons/icon";
import { useTheme } from "@/components/shell/theme-provider";
import { Button } from "@/components/ui/button";
import { Drawer, useDrawerDismiss } from "@/components/ui/drawer";
import { Segmented } from "@/components/ui/segmented";
import { useSession } from "@/components/wallet/session-context";
import { env } from "@/lib/env";
import { shortAddress } from "@/lib/format";
import { CURRENCY_OPTIONS, NOTIFICATION_ROWS, OUTCOME_OPTIONS, SLIPPAGE_OPTIONS, THEME_OPTIONS, TRACK_OPTIONS, WAIT_OPTIONS } from "../constants/settings";
import type { ToggleKey } from "../types/settings";
import { setSetting, useSettings } from "../utils/settings";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-bd py-4 first:border-0 first:pt-2">
      <h3 className="mb-3 text-base font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Block({ label, help, children }: { label: string; help?: ReactNode; children: ReactNode }) {
  return (
    <div className="py-2">
      <div className="mb-2 font-medium">{label}</div>
      {children}
      {help && <p className="mt-2 text-[13px] text-t2">{help}</p>}
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3.5 py-2.5">
      <div>
        <div className="font-medium">{label}</div>
        {hint && <div className="mt-0.5 text-[13px] text-t3">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className="relative h-6 w-10 shrink-0 rounded-full bg-s2 transition-colors after:absolute after:top-0.75 after:left-0.75 after:size-4.5 after:rounded-full after:bg-white after:transition-transform aria-checked:bg-ac aria-checked:after:translate-x-4"
    />
  );
}

function ToggleRow({ k, label, hint }: { k: ToggleKey; label: string; hint?: string }) {
  const s = useSettings();
  return (
    <Row label={label} hint={hint}>
      <Switch label={label} on={s[k]} onChange={(v) => setSetting(k, v)} />
    </Row>
  );
}

function WalletSection() {
  const { address, walletName, signIn, signOut } = useSession();
  const dismiss = useDrawerDismiss();
  return (
    <Section title="Wallet">
      {address ? (
        <Row label={walletName ?? "Wallet"} hint={shortAddress(address)}>
          <Button size="sm" danger onClick={() => { signOut(); dismiss(); }}>
            Disconnect
          </Button>
        </Row>
      ) : (
        <Row label="No wallet connected.">
          <Button size="sm" variant="primary" onClick={() => { dismiss(); signIn(); }}>
            Connect
          </Button>
        </Row>
      )}
    </Section>
  );
}

/** Settings drawer, as in the demo: trading, notifications, display, demo, privacy and wallet. */
export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { theme, setTheme } = useTheme();
  const s = useSettings();
  return (
    <Drawer title="Settings" onClose={onClose}>
      <Section title="Trading">
        <Block label="Max slippage" help={s.slip === "auto" ? "Auto uses 0.5% now. Your minimum is shown on Swap before you sign." : "Your minimum is shown on Swap before you sign."}>
          <Segmented full label="Max slippage" value={s.slip} onChange={(v) => setSetting("slip", v)} options={SLIPPAGE_OPTIONS} />
        </Block>
        <Block label="Max wait for matching" help="How long your order waits in rounds for a match before the rest goes to Jupiter.">
          <Segmented full label="Max wait" value={String(s.wait) as "1" | "3" | "5"} onChange={(v) => setSetting("wait", Number(v) as 1 | 3 | 5)} options={WAIT_OPTIONS} />
        </Block>
        <Block label="While matching" help="Show in the button keeps you on the page while the button fills as orders match. Open details shows each match as it lands. You can always open details from the button.">
          <Segmented full label="While matching" value={s.track} onChange={(v) => setSetting("track", v)} options={TRACK_OPTIONS} />
        </Block>
        <ToggleRow k="jup" label="Fill the rest on Jupiter" hint="If part of your order is not matched in time, it fills on Jupiter at the market price." />
        <Row label="Price guard" hint="Every fill stays within 1.0% of the CoinGecko price.">
          <span className="inline-flex h-5.5 items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--pos)_14%,transparent)] px-2 text-xs font-semibold whitespace-nowrap text-pos">
            <Icon name="shield" size={16} />
            Always on
          </span>
        </Row>
      </Section>

      <Section title="Notifications">
        {NOTIFICATION_ROWS.map((r) => (
          <ToggleRow key={r.key} k={r.key} label={r.label} hint={r.hint} />
        ))}
      </Section>

      <Section title="Display">
        <Block label="Currency" help="Example rates: 1 USD = 16,650 IDR and 1 USD = 0.94 EUR.">
          <Segmented full label="Currency" value={s.cur} onChange={(v) => setSetting("cur", v)} options={CURRENCY_OPTIONS} />
        </Block>
        <Block label="Theme">
          <Segmented full label="Theme" value={theme} onChange={setTheme} options={THEME_OPTIONS} />
        </Block>
        <ToggleRow k="hide" label="Hide balances" hint="Masks your portfolio value and amounts." />
      </Section>

      {env.mock && (
        <Section title="Demo">
          <Block label="Demo outcome" help="Random picks a realistic result. Choose one to show it on purpose.">
            <Segmented full label="Demo outcome" value={s.demo} onChange={(v) => setSetting("demo", v)} options={OUTCOME_OPTIONS} />
          </Block>
          <ToggleRow k="empty" label="Start with an empty wallet" hint="Shows the empty Overview and Activity screens." />
        </Section>
      )}

      <Section title="Privacy">
        <ToggleRow k="privacy" label="Hide my address in Circle proofs" hint="Proofs show a one-time ID instead of your wallet address." />
      </Section>

      <WalletSection />

      <p className="pt-2 text-xs leading-snug text-t3">Demo data. Nothing here touches a real wallet or network.</p>
    </Drawer>
  );
}
