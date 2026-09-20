'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function CertificationsPreview() {
  return (
    <div>
      <PreviewHeading label="Certifications" />
      <div className="mb-2">
        <div className="text-[10px] font-bold">Google Analytics Individual Qualification</div>
        <div className="text-[8px] text-[#6b7280] mt-[2px]">Google</div>
      </div>
      <div>
        <div className="text-[10px] font-bold">Contextual Marketing</div>
        <div className="text-[8px] text-[#6b7280] mt-[2px]">Hubspot Academy</div>
      </div>
    </div>
  );
}
