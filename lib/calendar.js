export function saveCalendar(visit) {
  const stamp = (d) =>
    new Date(d)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const text = (v) =>
    String(v)
      .replace(/\\/g, "\\\\")
      .replace(/[\r\n]+/g, " ")
      .replace(/[,;]/g, (c) => "\\" + c);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lush Ladies Beauty//Studio Diary//EN",
    "BEGIN:VEVENT",
    "UID:" + text(visit.id) + "@lush-ladies-beauty",
    "DTSTAMP:" + stamp(Date.now()),
    "DTSTART:" + stamp(visit.start),
    "DTEND:" + stamp(Date.parse(visit.start) + visit.minutes * 60000),
    "SUMMARY:" + text(visit.service + " with Claire Kelly"),
    "LOCATION:Hawkwood\\, East Kilbride",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:Beauty appointment tomorrow",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const url = URL.createObjectURL(
    new Blob([lines.join("\r\n") + "\r\n"], {
      type: "text/calendar;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "lush-ladies-appointment.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
