// Владелец сайта добавляет в posts копию записи и кладёт снимок рядом с index.html.
// Дата публикации — ГГГГ-ММ-ДД. Публикация через основную ветку GitHub Pages.
const posts = [
  {
    game: "Березняк: Мёртвая тишина",
    version: "0.1.1",
    date: "2026-12-29",
    title: "Смена режима экрана без перезапуска",
    text: "В настройках графики теперь можно переключаться между оконным и полноэкранным режимами прямо во время игры. При следующем запуске игра откроется в выбранном режиме.",
    screenshot: "bereznyak-city.png",
    alt: "Туманная улица между многоэтажками в игре «Березняк»"
  },
];

const dates = new Intl.DateTimeFormat("ru-RU", {dateStyle: "long", timeZone: "UTC"});
for (const post of posts.sort((a,b) => b.date.localeCompare(a.date))) {
  const card = document.createElement("article");
  card.innerHTML = `<img loading="lazy" width="768" height="432">
    <div><time></time><strong></strong><h3></h3><p></p></div>`;
  const img = card.querySelector("img");
  img.src = post.screenshot;
  img.alt = post.alt;
  const time = card.querySelector("time");
  time.dateTime = post.date;
  time.textContent = dates.format(new Date(post.date));
  card.querySelector("strong").textContent = post.game + " · v" + post.version;
  card.querySelector("h3").textContent = post.title;
  card.querySelector("p").textContent = post.text;
  document.getElementById("posts").append(card);
}

const faq = document.querySelector("details");
faq.addEventListener("toggle", () => {
  if (faq.open) faq.scrollIntoView({block: "nearest"});
});
