import React from 'react';
import { Editable } from '../ui/BuilderUI';
import DatePickerModal from '../modals/DatePickerModal';

export const DatePeriodField = ({
  value,
  onChange,
  pickerOpen,
  onOpenPicker,
  onClosePicker,
  onConfirm,
}: {
  value: string;
  onChange: (v: string) => void;
  pickerOpen: boolean;
  onOpenPicker: () => void;
  onClosePicker: () => void;
  onConfirm: (v: string) => void;
}) => (
  <div className="relative shrink-0">
    {/* Removed stopPropagation so clicking date activates the entry */}
    <div
      className="group/date flex items-center justify-end cursor-pointer"
      onClick={onOpenPicker}
    >
      <Editable
        value={value}
        onChange={onChange}
        placeholder="Date period"
        showFocusLine
        className="text-[10px] text-gray-500 shrink-0 text-right"
      />
    </div>

    {pickerOpen && (
      <DatePickerModal
        align="right"
        initialValue={value}
        onConfirm={v => {
          onConfirm(v);
          onClosePicker();
        }}
        onClose={onClosePicker}
      />
    )}
  </div>
);
