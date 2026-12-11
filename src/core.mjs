export function localInstant(date, time, zone) {
  const target = Date.parse(date + 'T' + (time || '00:00') + ':00Z')
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  })
  let guess = target
  for (let i = 0; i < 3; i++) {
    const p = Object.fromEntries(clock.formatToParts(guess).map(t => [t.type, t.value]))
    const observed = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
    guess += target - observed
    if (target === observed) break
  }
  return guess
}

export function nextDate(date) {
  const day = new Date(date + 'T12:00:00Z')
  day.setUTCDate(day.getUTCDate() + 1)
  return day.toISOString().slice(0, 10)
}

export function remaining(target, now) {
  const seconds = Math.max(0, Math.ceil((target - now) / 1000))
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
}

const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const escapeICS = s => s.replace(/\\/g, '\\\\').replace(/\r\n|\n|\r/g, '\\n').replace(/[,;]/g, c => '\\' + c)
function fold(line) {
  let result = '', bytes = 0
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length
    if (bytes + n > 75) { result += '\r\n '; bytes = 1 }
    result += ch
    bytes += n
  }
  return result
}

export function calendar(config, lang, now = Date.now()) {
  const { date, time, endTime, timezone, bride, groom, venue } = config
  const schedule = time ? ['DTSTART:' + stamp(localInstant(date, time, timezone))]
    : ['DTSTART;VALUE=DATE:' + date.replaceAll('-', ''), 'DTEND;VALUE=DATE:' + nextDate(date).replaceAll('-', '')]
  if (time && endTime) schedule.push('DTEND:' + stamp(localInstant(endTime <= time ? nextDate(date) : date, endTime, timezone)))
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding Invitation//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:' + encodeURIComponent([groom.full.en,bride.full.en,date].join('-')) + '@wedding-invitation',
    'DTSTAMP:' + stamp(now), ...schedule,
    'SUMMARY:' + escapeICS(groom.first[lang] + (lang === 'en' ? ' & ' : ' एवं ') + bride.first[lang] + (lang === 'en' ? ' — Wedding' : ' — शुभ विवाह')),
    'LOCATION:' + escapeICS([venue.name,venue.city,venue.state,venue.country].map(label => label[lang]).join(', ')),
    'DESCRIPTION:' + escapeICS(venue.directions),'URL:' + venue.directions,'END:VEVENT','END:VCALENDAR',''
  ].map(fold).join('\r\n')
}
