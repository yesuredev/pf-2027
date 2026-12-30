import styles from "./howtiworks-bak.module.scss";

export default function HowtiworksBak() {
  return (
    <section className={styles.process}>
      <div className={styles.processStage}>
        <h2>
          <span data-dot-target="" className={styles.marker} aria-hidden="true" />
          How it works
        </h2>
        <ol>
          <li>
            <h4>Send Brief</h4>
            <span aria-hidden="true">✍️</span>
            <p>
              Send us a complete brief along with documents & requirements to
              estimate the project & get started.
            </p>
          </li>
          <li>
            <h4>Stay in touch</h4>
            <p>
              Review preliminary results and leave your feedback for us to
              continue or make corrections.
            </p>
          </li>
          <li>
            <h4>Approve</h4>
            <p>
              Approve the draft version of the services you like and want us
              to deliver.
            </p>
          </li>
          <li>
            <h4>Get results</h4>
            <p>
              Receive the perfect quality of your services on time & leave us
              a review if you like.
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}
