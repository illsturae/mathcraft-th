import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
  testId?: string;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (tabId: string) => void;
  ariaLabel: string;
  keepMounted?: boolean;
  idPrefix?: string;
  className?: string;
  testId?: string;
  'data-testid'?: string;
}

function resolveInitialTabId(items: TabItem[], preferred?: string): string {
  if (preferred) {
    const match = items.find((item) => item.id === preferred && !item.disabled);
    if (match) return match.id;
  }
  const firstEnabled = items.find((item) => !item.disabled);
  return firstEnabled ? firstEnabled.id : (items[0]?.id ?? '');
}

/**
 * Full WAI-ARIA APG Tabs component supporting controlled/uncontrolled state,
 * roving `tabIndex`, and `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation skipping disabled tabs.
 */
export function Tabs({
  items,
  activeId: controlledActiveId,
  defaultActiveId,
  onChange,
  ariaLabel,
  keepMounted = false,
  idPrefix,
  className,
  testId,
  'data-testid': dataTestId,
}: TabsProps) {
  const autoId = useId();
  const prefix = idPrefix ?? `tabs-${autoId.replace(/:/g, '')}`;
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [uncontrolledId, setUncontrolledId] = useState<string>(() =>
    resolveInitialTabId(items, defaultActiveId),
  );

  const isControlled = controlledActiveId !== undefined;
  const candidateId = isControlled ? controlledActiveId : uncontrolledId;
  const currentActiveId = items.some((item) => item.id === candidateId)
    ? candidateId
    : resolveInitialTabId(items);

  const activateTab = (nextId: string) => {
    const target = items.find((item) => item.id === nextId);
    if (!target || target.disabled) return;
    if (!isControlled) {
      setUncontrolledId(nextId);
    }
    onChange?.(nextId);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const enabledIndices = items
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx !== -1);

    if (enabledIndices.length === 0) return;

    const enabledPos = enabledIndices.indexOf(currentIndex);
    let nextIndex: number | null = null;

    switch (event.key) {
      case 'ArrowRight': {
        const nextPos = enabledPos === -1 ? 0 : (enabledPos + 1) % enabledIndices.length;
        nextIndex = enabledIndices[nextPos];
        break;
      }
      case 'ArrowLeft': {
        const prevPos =
          enabledPos === -1
            ? enabledIndices.length - 1
            : (enabledPos - 1 + enabledIndices.length) % enabledIndices.length;
        nextIndex = enabledIndices[prevPos];
        break;
      }
      case 'Home': {
        nextIndex = enabledIndices[0];
        break;
      }
      case 'End': {
        nextIndex = enabledIndices[enabledIndices.length - 1];
        break;
      }
      default:
        return;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextItem = items[nextIndex];
      activateTab(nextItem.id);
      tabRefs.current[nextItem.id]?.focus();
    }
  };

  const resolvedTestId = dataTestId ?? testId;

  return (
    <div className={`tabs${className ? ` ${className}` : ''}`} data-testid={resolvedTestId}>
      <div className="tabs__list" role="tablist" aria-label={ariaLabel}>
        {items.map((item, index) => {
          const isSelected = item.id === currentActiveId;
          const tabDomId = `${prefix}-tab-${item.id}`;
          const panelDomId = `${prefix}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[item.id] = el;
              }}
              id={tabDomId}
              type="button"
              role="tab"
              className="tabs__tab"
              aria-selected={isSelected}
              aria-controls={isSelected || keepMounted ? panelDomId : undefined}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              data-testid={item.testId}
              onClick={() => activateTab(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              <span>{item.label}</span>
              {item.badge ? <span>{item.badge}</span> : null}
            </button>
          );
        })}
      </div>

      {items.map((item) => {
        const isSelected = item.id === currentActiveId;
        if (!keepMounted && !isSelected) {
          return null;
        }
        const tabDomId = `${prefix}-tab-${item.id}`;
        const panelDomId = `${prefix}-panel-${item.id}`;

        return (
          <div
            key={item.id}
            id={panelDomId}
            role="tabpanel"
            aria-labelledby={tabDomId}
            tabIndex={0}
            hidden={!isSelected}
            className="tabs__panel"
          >
            {item.content}
          </div>
        );
      })}
    </div>
  );
}
