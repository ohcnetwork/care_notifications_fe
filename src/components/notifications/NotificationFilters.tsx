import * as Popover from "@radix-ui/react-popover";
import { ChevronLeft, ChevronRight, ListFilter, Search, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";

import { useTranslation } from "@/hooks/useTranslation";

export interface FilterGroup {
  key: string;
  label: string;
  icon: ReactNode;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

// Row sizing follows care_fe's filter menus: 44px on mobile, 40px from md up.
const rowClass =
  "relative flex min-h-11 w-full cursor-default items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground md:min-h-10 md:px-2";

function RadioMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded-full border bg-background",
        checked ? "border-(--primary)" : "border-input",
      )}
    >
      {checked && <span className="size-2 rounded-full bg-(--primary)" />}
    </span>
  );
}

function OptionPicker({
  group,
  onBack,
  onPick,
}: {
  group: FilterGroup;
  onBack: () => void;
  onPick: (value: string) => void;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  const query = search.trim().toLowerCase();
  const matches = group.options.filter((o) =>
    o.label.toLowerCase().includes(query),
  );
  const selected = matches.filter((o) => o.value === group.value);
  const others = matches.filter((o) => o.value !== group.value);

  const renderOption = (option: { value: string; label: string }) => (
    <button
      key={option.value}
      type="button"
      role="option"
      aria-selected={option.value === group.value}
      className={rowClass}
      onClick={() => onPick(option.value)}
    >
      <RadioMark checked={option.value === group.value} />
      <span className="truncate">{option.label}</span>
    </button>
  );

  return (
    <div>
      <div className="p-1">
        <button
          type="button"
          onClick={onBack}
          aria-label={t("back")}
          className={cn(rowClass, "cursor-pointer font-medium")}
        >
          <ChevronLeft className="size-4 text-muted-foreground" />
          {group.label}
        </button>
      </div>
      <div className="h-px bg-border" />
      <div className="w-full shrink-0 px-1 pt-2 pb-2 md:pt-1">
        <label className="flex h-12 w-full items-center gap-2 rounded-sm border border-input/30 bg-input/30 pl-2 transition-[color,box-shadow] has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 md:h-10">
          <Search className="size-4 shrink-0 text-muted-foreground opacity-50" />
          <input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("search_field", { field: group.label })}
            aria-label={t("search_field", { field: group.label })}
            autoComplete="off"
            className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-1 py-1 text-base shadow-none outline-none placeholder:text-placeholder-foreground focus:border-0 focus:shadow-none focus:ring-0 md:text-sm"
          />
        </label>
      </div>
      <div role="listbox" className="max-h-72 overflow-y-auto">
        {matches.length === 0 && (
          <p className="py-3 text-center text-sm text-muted-foreground">
            {t("no_results_found")}
          </p>
        )}
        {selected.length > 0 && (
          <div className="p-1">
            <p className="px-2 py-1.5 text-xs font-medium text-soft-foreground">
              {t("selected")}
            </p>
            {selected.map(renderOption)}
          </div>
        )}
        {selected.length > 0 && others.length > 0 && (
          <div className="h-px bg-border" />
        )}
        {others.length > 0 && (
          <div className="p-1">{others.map(renderOption)}</div>
        )}
      </div>
    </div>
  );
}

/** Filter button + chips, in the style of care_fe's MultiFilter. */
export function NotificationFilters({ groups }: { groups: FilterGroup[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const active = groups.find((g) => g.key === activeKey);
  const selected = groups.filter((g) => g.value);

  const close = () => {
    setOpen(false);
    setActiveKey(null);
  };

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setActiveKey(null);
        }}
      >
        <Popover.Trigger asChild>
          <Button variant="outline">
            <ListFilter className="size-4" />
            {t("filter")}
          </Button>
        </Popover.Trigger>
        {/* No portal: the plugin's styles are scoped to its container. */}
        <Popover.Content
          align="start"
          sideOffset={6}
          className={cn(
            "z-50 max-w-[calc(100vw-2rem)] overflow-hidden rounded-md bg-popover text-popover-foreground shadow-xl ring-1 ring-foreground/10 outline-none",
            active ? "w-80" : "w-56",
          )}
        >
          {active ? (
            <OptionPicker
              key={active.key}
              group={active}
              onBack={() => setActiveKey(null)}
              onPick={(value) => {
                active.onChange(value);
                close();
              }}
            />
          ) : (
            <div className="p-1">
              {groups.map((group) => (
                <button
                  key={group.key}
                  type="button"
                  className={rowClass}
                  onClick={() => setActiveKey(group.key)}
                >
                  <span className="text-muted-foreground">{group.icon}</span>
                  <span className="flex-1">{group.label}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          )}
        </Popover.Content>
      </Popover.Root>

      {selected.map((group) => (
        <span
          key={group.key}
          className="inline-flex h-12 items-center gap-1.5 rounded-md border border-stronger-border bg-background pr-1 pl-3 text-sm shadow-md md:h-10"
        >
          <span className="text-muted-foreground">{group.label}</span>
          <span className="font-medium">
            {group.options.find((o) => o.value === group.value)?.label ??
              group.value}
          </span>
          <button
            type="button"
            onClick={() => group.onChange("")}
            aria-label={t("clear_filters")}
            className="rounded-sm p-1 text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <X className="size-3.5" />
          </button>
        </span>
      ))}
    </div>
  );
}
