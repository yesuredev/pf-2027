import { useState } from "react";
import Button from "../../components/common/Button.jsx";
import styles from "./Contact.module.scss";

const recipient = "sheer@kakao.com";
const services = [
  ["Web Design", "UI/UX", "Web Animation", "Application Design"],
  ["Site from scratch", "HTML/CSS coding", "Front-end Development"],
  ["Other"],
];
const budgets = ["5-10", "10-50", "50-100", "100-500", "500-1K", "1K+"];

function Option({ children, ...props }) {
  return (
    <label className={styles.option}>
      <input {...props} value={children} />
      <span>{children}</span>
      <span className={styles.fill} aria-hidden="true">{children}</span>
    </label>
  );
}

function validate(form) {
  const { userName, email, budget } = form.elements;
  const errors = {};
  if (!userName.value.trim()) errors.userName = "Please fill your name";
  if (!email.validity.valid) errors.email = "Please enter a valid email";
  if (!budget.value) errors.budget = "Please select a budget";
  return errors;
}

function Field({ name, type = "text", placeholder, error }) {
  return (
    <div className={styles.field}>
      <input
        name={name}
        type={type}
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
  const canShare = files.length > 0 && navigator.share && navigator.canShare?.({ files });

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

    const data = new FormData(form);
    const name = data.get("userName").trim();
    const title = `Project request from ${name}`;
    const text = [
      `Name: ${name}`,
      `Email: ${data.get("email")}`,
      `I need: ${data.getAll("service").join(", ") || "—"}`,
      `Budget (USD): ${data.get("budget")}`,
      "",
      data.get("project").trim(),
    ].join("\r\n");

    // mailto는 파일을 전달하지 못하므로 지원 기기에서는 공유 시트를 사용한다.
    if (canShare) {
      try {
        await navigator.share({ title, text: `To: ${recipient}\r\n${text}`, files });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    setNotice(`Finish sending in your email app${files.length ? " and attach your files there" : ""}. If it didn’t open, email ${recipient}.`);
    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`;
  }

  return (
    <main className={styles.contact} data-page="contact">
      <form noValidate onSubmit={submit} onChange={(event) => {
        if (errors) setErrors(validate(event.currentTarget));
        setNotice("");
      }}>
        <h1>Get in touch</h1>
        <fieldset>
          <legend>I need</legend>
          <div className={styles.services}>
            {services.map((row) => (
              <div key={row[0]}>
                {row.map((service) => <Option key={service} type="checkbox" name="service">{service}</Option>)}
              </div>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Info</legend>
          <div className={styles.info}>
            <Field name="userName" placeholder="Your name" error={errors?.userName} />
            <Field name="email" type="email" placeholder="Your email" error={errors?.email} />
            <textarea name="project" rows={1} placeholder="About your project" aria-label="About your project" />
          </div>
          <div className={styles.attachments}>
            <label className={styles.attach}>
              <input type="file" multiple onChange={(event) => {
                const selected = Array.from(event.target.files);
                setFiles((current) => [...current, ...selected]);
                event.target.value = "";
              }} />
              Add attachment
            </label>
            {files.map((file, index) => (
              <button type="button" key={index} aria-label={`Remove ${file.name}`}
                onClick={() => {
                  setFiles(files.filter((item) => item !== file));
                  setNotice("");
                }}>
                {file.name} ×
              </button>
            ))}
            {files.length > 0 && (
              <p>{canShare ? `Choose your email app and send to ${recipient}.` : "Attach the selected files manually in your email app."}</p>
            )}
          </div>
        </fieldset>
        <fieldset>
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
          <Button type="submit" magnetic={false} className={styles.send}>Send request</Button>
          {notice && <p role="status">{notice}</p>}
        </div>
      </form>
    </main>
  );
}
