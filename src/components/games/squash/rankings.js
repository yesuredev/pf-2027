export const levels = ["Easy", "Normal", "Hard", "HELL"];
const rates = [1, 3, 5, 20];
export function points({ level, score: [player, cpu], phase }) {
  const won = phase === "over" && player > cpu;
  return (player + (won ? 10 : 0)) * rates[level];
}

const config = {
  apiKey: "AIzaSyBOJoNAHV472nFGuyz4sv195-4kaZdKkNE",
  authDomain: "pf-2027.firebaseapp.com",
  projectId: "pf-2027",
  appId: "1:325044215152:web:c0d79797235c3bd10183b5",
};

let connection;

async function connect() {
  const base = "https://www.gstatic.com/firebasejs/13.5.1/firebase-";
  const [app, auth, db] = await Promise.all(
    ["app", "auth", "firestore"].map(name => import(/* @vite-ignore */ base + name + ".js")),
  );
  const firebase = app.initializeApp(config);
  const session = auth.getAuth(firebase);
  await session.authStateReady();
  const user = session.currentUser ?? (await auth.signInAnonymously(session)).user;
  const scores = db.collection(db.getFirestore(firebase), "squashScores");
  return { db, scores, own: db.doc(scores, user.uid) };
}

function ready() {
  connection ??= connect().catch(error => {
    connection = undefined;
    throw error;
  });
  return connection;
}

export function subscribeScores(update, fail) {
  let closed = false;
  let stop;
  ready().then(({ db, scores }) => {
    if (closed) return;
    const top = db.query(scores, db.orderBy("total", "desc"), db.limit(5));
    stop = db.onSnapshot(top, snapshot => update(snapshot.docs.map(doc => doc.data())), fail);
  }).catch(error => {
    if (!closed) fail(error);
  });
  return () => {
    closed = true;
    stop?.();
  };
}

export async function saveBest(name, match) {
  const total = match && points(match);
  if (match && (!total || match.phase !== "over")) return;
  const { db, own } = await ready();
  await db.runTransaction(own.firestore, async transaction => {
    const previous = (await transaction.get(own)).data();
    if (match && total > (previous?.total ?? 0)) {
      const [player, cpu] = match.score;
      transaction.set(own, { name, level: match.level, total, player, cpu });
    } else if (!match && previous && name !== previous.name) {
      transaction.update(own, { name });
    }
  });
}
