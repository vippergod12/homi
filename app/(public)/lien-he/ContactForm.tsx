"use client";

import { useState, useTransition } from "react";
import { getZaloUrl, getHotline } from "@/lib/utils/zalo";
import { apiSubmitContact } from "@/lib/api-client";

const BUDGET_OPTIONS = [
  "Dưới 10 triệu",
  "10 — 20 triệu",
  "20 — 35 triệu",
  "35 — 60 triệu",
  "Trên 60 triệu",
];

const TYPE_OPTIONS = ["Studio", "1PN", "2PN", "3PN", "Duplex / Penthouse"];

// VN mobile: bắt đầu 0 hoặc +84, đầu số 3/5/7/8/9, tổng 10 chữ số (sau 0)
const VN_PHONE_REGEX = /^(0|\+?84)(3|5|7|8|9)\d{8}$/;

type FormErrors = Partial<Record<"name" | "phone", string>>;

export default function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [type, setType] = useState(TYPE_OPTIONS[2]);
  const [district, setDistrict] = useState("");
  const [note, setNote] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ [k: string]: boolean }>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (name.trim().length < 2) {
      errs.name = "Vui lòng nhập họ tên (ít nhất 2 ký tự).";
    }
    const cleanPhone = phone.replace(/[\s\-().]/g, "");
    if (!cleanPhone) {
      errs.phone = "Vui lòng nhập số điện thoại.";
    } else if (!VN_PHONE_REGEX.test(cleanPhone)) {
      errs.phone = "Số điện thoại không hợp lệ. VD: 0987 654 321";
    }
    return errs;
  };

  const validateField = (field: "name" | "phone") => {
    const errs = validate();
    setErrors((prev) => ({ ...prev, [field]: errs[field] }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, phone: true });
    setServerError(null);
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      // Cuộn về field lỗi đầu tiên cho mượt
      const firstKey = Object.keys(errs)[0];
      const el = document.querySelector(`[data-field="${firstKey}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    try {
      const saved = await apiSubmitContact({
        name: name.trim(),
        phone: phone.trim(),
        budget,
        type,
        district: district.trim() || undefined,
        note: note.trim() || undefined,
        source: "lien-he",
      });
      setSubmittedId(saved.id);

      // Tạo cảm giác "chuyển trang mượt": fade-out form, fade-in success
      startTransition(() => {
        setSubmitted(true);
      });

      // Cuộn về đầu form cho người dùng thấy thông báo (smooth)
      setTimeout(() => {
        const node = document.querySelector(".contact-form");
        node?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Không gửi được yêu cầu. Vui lòng thử lại."
      );
    }
  };

  const reset = () => {
    setName("");
    setPhone("");
    setDistrict("");
    setNote("");
    setBudget(BUDGET_OPTIONS[1]);
    setType(TYPE_OPTIONS[2]);
    setErrors({});
    setTouched({});
    setSubmittedId(null);
    setSubmitted(false);
    setServerError(null);
  };

  const hotline = getHotline();

  if (submitted) {
    return (
      <section
        className="contact-form contact-form--success"
        aria-live="polite"
      >
        <div className="success-icon" aria-hidden="true">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <span className="eyebrow" style={{ color: "var(--sage-700)" }}>
          Đã gửi thành công
        </span>
        <h2>Cảm ơn {name.split(" ").pop() || "bạn"}!</h2>
        <p className="success-msg">
          Chúng tôi đã nhận được yêu cầu của bạn. Đội tư vấn HOMI sẽ liên hệ qua
          Zalo / số <strong className="num">{phone}</strong> trong vòng 30 phút
          (giờ hành chính).
        </p>

        {submittedId && (
          <p className="success-code">
            Mã yêu cầu của bạn:{" "}
            <strong className="num">
              #{submittedId.toString().padStart(5, "0")}
            </strong>
          </p>
        )}

        <ul className="success-summary">
          <li>
            <span>Loại căn</span>
            <strong>{type}</strong>
          </li>
          <li>
            <span>Ngân sách</span>
            <strong>{budget}</strong>
          </li>
          {district && (
            <li>
              <span>Khu vực</span>
              <strong>{district}</strong>
            </li>
          )}
        </ul>

        <div className="success-actions">
          {(() => {
            const zaloShortcutMsg = [
              `Chào HOMI, mình vừa gửi yêu cầu trên website${
                submittedId ? ` (mã #${submittedId})` : ""
              }:`,
              `• Họ tên: ${name.trim()}`,
              `• SĐT: ${phone.trim()}`,
              `• Ngân sách: ${budget} · Loại căn: ${type}`,
              district ? `• Khu vực: ${district.trim()}` : null,
              note ? `• Ghi chú: ${note.trim()}` : null,
              `Mong được tư vấn sớm.`,
            ]
              .filter(Boolean)
              .join("\n");
            const zaloUrl = getZaloUrl(zaloShortcutMsg);
            return zaloUrl && zaloUrl !== "#" ? (
              <a
                href={zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-accent"
              >
                Nhắn Zalo cho HOMI
              </a>
            ) : null;
          })()}
          {hotline && (
            <a href={`tel:${hotline}`} className="btn btn-ghost">
              Gọi {hotline}
            </a>
          )}
          <button type="button" onClick={reset} className="btn btn-link">
            Gửi yêu cầu khác
          </button>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={submit}
      className={`contact-form${isPending ? " is-pending" : ""}`}
      noValidate
    >
      <header className="contact-form-head">
        <span className="eyebrow" style={{ color: "var(--sage-700)" }}>
          Gửi yêu cầu
        </span>
        <h2>Tìm căn hộ phù hợp với bạn.</h2>
        <p>
          Điền thông tin bên dưới — đội tư vấn HOMI sẽ phản hồi qua điện thoại /
          Zalo trong vòng 30 phút (giờ hành chính).
        </p>
      </header>

      <div className="contact-form-body">
        <div className="field" data-field="name">
          <label className="label">Họ tên *</label>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (touched.name) validateField("name");
            }}
            onBlur={() => {
              setTouched((t) => ({ ...t, name: true }));
              validateField("name");
            }}
            placeholder="Nguyễn Văn A"
            aria-invalid={!!errors.name}
            className={errors.name ? "input-error" : ""}
            autoComplete="name"
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="field" data-field="phone">
          <label className="label">Số điện thoại / Zalo *</label>
          <input
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (touched.phone) validateField("phone");
            }}
            onBlur={() => {
              setTouched((t) => ({ ...t, phone: true }));
              validateField("phone");
            }}
            placeholder="0987 654 321"
            inputMode="tel"
            type="tel"
            aria-invalid={!!errors.phone}
            className={errors.phone ? "input-error" : ""}
            autoComplete="tel"
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        <div className="field-row">
          <div className="field">
            <label className="label">Ngân sách / tháng</label>
            <select value={budget} onChange={(e) => setBudget(e.target.value)}>
              {BUDGET_OPTIONS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">Loại căn</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {TYPE_OPTIONS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="label">Khu vực mong muốn (tuỳ chọn)</label>
          <input
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="Q.1, Thảo Điền, Phú Mỹ Hưng..."
          />
        </div>

        <div className="field">
          <label className="label">Ghi chú thêm (tuỳ chọn)</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            placeholder="Ví dụ: cần view sông, có hồ bơi, gần trường BIS, dọn vào tháng sau..."
          />
        </div>

        {serverError && (
          <div className="contact-form-server-error" role="alert">
            <strong>Có lỗi xảy ra.</strong> {serverError}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-accent btn-lg contact-form-submit"
          disabled={isPending}
        >
          {isPending ? "Đang gửi..." : "Gửi yêu cầu tư vấn"}
        </button>

        <p className="contact-form-note">
          Bằng việc gửi yêu cầu, bạn đồng ý để HOMI liên hệ tư vấn căn hộ phù hợp.
        </p>
      </div>
    </form>
  );
}
