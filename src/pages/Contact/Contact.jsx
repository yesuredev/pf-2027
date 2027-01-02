import { useRef, useState } from "react";
import useMagnetic from "../../hooks/useMagnetic.js";
import Button from "../../components/common/Button.jsx";
import styles from "./Contact.module.scss";

import { services, budgets, maxFiles, maxBytes, maxName, maxProject, accept, validFilename } from "../../../functions/contactConfig.js";

const endpoint = import.meta.env.DEV ? "/api/contact" : "https://asia-northeast3-pf-2027.cloudfunctions.net/contact";

async function encodeFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 32768) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  }
  return { filename: file.name, content: btoa(binary) };
}

function MagneticControl({ as: Control = "label", children, ...props }) {
  const { targetRef, areaProps } = useMagnetic();

  return (
    <span className={styles.magneticArea} {...areaProps}>
      <Control {...props} ref={targetRef}>{children}</Control>
    </span>
  );
}

function Option({ children, ...props }) {
  return (
    <MagneticControl className={styles.option}>
      <input {...props} value={children} />
      <span>{children}</span>
      <span className={styles.fill} aria-hidden="true">{children}</span>
    </MagneticControl>
  );
}

function validate(form) {
  const { userName, email, budget } = form.elements;
  const errors = {};
  if (!userName.value.trim()) errors.userName = "Please fill your name";
  if (!email.validity.valid || !email.value.split("@")[1]?.includes(".")) errors.email = "Please enter a valid email";
  if (!budget.value) errors.budget = "Please select a budget";
  return errors;
}

function Field({ name, type = "text", placeholder, error }) {
  return (
    <div className={styles.field}>
      <input
        name={name}
        type={type}
        maxLength={type === "email" ? 254 : maxName}
        autoComplete={type === "email" ? "email" : "name"}
        required
        placeholder={placeholder}
        aria-label={placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? name + "-error" : undefined}
      />
      {error && <p className={styles.error} id={name + "-error"}>{error}</p>}
    </div>
  );
}

export default function Contact() {
  const [errors, setErrors] = useState(null);
  const [files, setFiles] = useState([]);
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const fileError = files.length > maxFiles || files.reduce((sum, f) => sum + f.size, 0) > maxBytes
    ? "Remove files to stay within 5 files and 10 MB total."
    : files.some(f => !validFilename(f.name) || !f.size)
      ? "Remove empty or unsupported files. Use PDF, JPG, PNG or WebP."
      : "";
  const requestId = useRef(null);

  function changed() {
    requestId.current = null;
    setNotice("");
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const issues = validate(form);
    setErrors(issues);
    if (Object.keys(issues).length) {
      if (issues.userName) form.elements.userName.focus();
      else form.querySelector("input:invalid")?.focus();
      return;
    }

    if (sending || fileError) return;
    const data = new FormData(form);
    setSending(true);
    setNotice("");
    try {
      requestId.current ??= crypto.randomUUID();
      const payload = {
        requestId: requestId.current,
        name: data.get("userName").trim(),
        email: data.get("email").trim(),
        services: data.getAll("service"),
        budget: data.get("budget"),
        project: data.get("project").trim(),
        files: await Promise.all(files.map(encodeFile)),
      };
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(35000),
      });
      if (response.status === 429) return setNotice("Please wait a minute and try again.");
      if (response.status === 400) return setNotice("Please check your details and attachment formats.");
      if (response.status !== 200 || response.headers.get("content-type")?.includes("text/html")) throw new Error();
      form.reset();
      setFiles([]);
      setErrors(null);
      requestId.current = null;
      setNotice("Thank you! Your request has been sent.");
    } catch {
      setNotice("Couldn’t confirm delivery. Try again or email sheer@kakao.com.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className={styles.contact} data-page="contact">
      <form noValidate onSubmit={submit} onChange={(event) => {
        if (errors) setErrors(validate(event.currentTarget));
        changed();
      }}>
        <h1>Get in touch</h1>
        <fieldset disabled={sending}>
          <legend>I need</legend>
          <div className={styles.services}>
            {services.map((row) => (
              <div key={row[0]}>
                {row.map((service) => <Option key={service} type="checkbox" name="service">{service}</Option>)}
              </div>
            ))}
          </div>
        </fieldset>
        <fieldset disabled={sending}>
          <legend>Info</legend>
          <div className={styles.info}>
            <Field name="userName" placeholder="Your name" error={errors?.userName} />
            <Field name="email" type="email" placeholder="Your email" error={errors?.email} />
            <textarea maxLength={maxProject} name="project" rows={1} placeholder="About your project" aria-label="About your project" />
          </div>
          <div className={styles.attachments}>
            <MagneticControl className={styles.attach}>
              <input type="file" accept={accept} multiple onChange={(event) => {
                const selected = Array.from(event.target.files);
                event.target.value = "";
                setFiles([...files, ...selected]);
              }} />
              Add attachment
            </MagneticControl>
            {files.map((file, index) => (
              <MagneticControl as="button" type="button" key={index} aria-label={`Remove ${file.name}`}
                onClick={() => {
                  setFiles(files.filter((item) => item !== file));
                  changed();
                }}>
                {file.name} ×
              </MagneticControl>
            ))}
            {files.length > 0 && <p role="status">{fileError || "PDF, JPG, PNG or WebP · 5 files, 10 MB total"}</p>}
          </div>
        </fieldset>
        <fieldset disabled={sending}>
          <legend>Budget (USD)</legend>
          <div className={styles.budgets}>
            {budgets.map((budget) => (
              <Option key={budget} type="radio" name="budget" required
                aria-invalid={!!errors?.budget} aria-describedby={errors?.budget ? "budget-error" : undefined}>
                {budget}
              </Option>
            ))}
          </div>
          {errors?.budget && <p className={styles.error} id="budget-error">{errors.budget}</p>}
        </fieldset>
        <div className={styles.submit}>
          <Button disabled={sending || !!fileError} type="submit" className={styles.send}>{sending ? "Sending…" : "Send request"}</Button>
          {notice && <p role="status">{notice}</p>}
        </div>
      </form>
    </main>
  );
}
