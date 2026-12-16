"use client";

import { useState } from "react";
import { APPLY_URL } from "@/lib/site";

const fields = [
  {
    key: "team",
    label: "팀",
    options: ["1~2명", "3~5명", "6명 이상"],
  },
  {
    key: "traction",
    label: "성과",
    options: ["아직 없음", "사용자·고객 있음", "매출 있음"],
  },
  {
    key: "product",
    label: "제품",
    options: ["출시 후 운영 중", "계속 고도화 중"],
  },
] as const;

export default function ValueTry() {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const ready = fields.every((field) => picked[field.key]);

  return (
    <div className="value-try">
      <div className="value-fields">
        {fields.map((field) => (
          <label key={field.key}>
            <span>{field.label}</span>
            <select
              value={picked[field.key] ?? ""}
              onChange={(event) =>
                setPicked((current) => ({ ...current, [field.key]: event.target.value }))
              }
            >
              <option value="">선택</option>
              {field.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <div className={`value-lock${ready ? " is-ready" : ""}`}>
        <div className="value-range" aria-hidden="true">
          <span>하단</span>
          <strong>••억</strong>
          <span>상단</span>
          <strong>••억</strong>
        </div>
        <p>
          {ready
            ? "입력한 기준으로 범위를 준비했습니다. 정확한 금액은 로그인 후 확인할 수 있습니다."
            : "세 가지만 고르면, 우리 회사 범위를 확인할 준비가 됩니다."}
        </p>
        <a className="btn btn-primary" href={APPLY_URL} target="_blank" rel="noopener noreferrer">
          로그인하고 확인하기
        </a>
      </div>
    </div>
  );
}
