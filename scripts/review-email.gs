/**
 * "Leave a review" form on theliturgicalclassroom.com (review.html).
 *
 * Runs as a Google Apps Script web app in Adam's Google Workspace account (script.google.com),
 * so the email is sent from his own account. The website posts the form here; this script
 * emails Adam the review in the body plus the same answers as a CSV attachment.
 * Reviews are never published automatically: Adam decides which ones go on the site,
 * and only those whose writer ticked the permission box.
 *
 * Setup (one time, done by Adam in his own Google account), same as the bulk-order form:
 *   1. script.google.com > New project > replace everything with this file > Save.
 *   2. Project Settings (gear) > Time zone: (GMT-05:00) Eastern Time - New York.
 *   3. Deploy > New deployment > type "Web app"; Execute as: Me; Who has access: Anyone > Deploy.
 *   4. Authorize when Google asks, then copy the "Web app URL" (ends in /exec) into ENDPOINT in review.js.
 * After editing this script later: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy,
 * which keeps the same URL.
 *
 * Kept to plain, older JavaScript and plain ASCII characters so it pastes and runs anywhere.
 */

var TO = 'adam@attendingtowhatmatters.com';
var SUBJECT = 'Book Review From Website';

function doPost(e) {
  try {
    var p = (e && e.parameter) || {};

    // Spam trap: people never see the "website" field; bots fill it in. Pretend it worked.
    if (p.website) return reply_({ ok: true });

    var name = clean_(p.name, 200);
    var email = clean_(p.email, 200);
    var rating = parseInt(p.rating, 10);
    var review = clean_(p.review, 8000);

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !(rating >= 1 && rating <= 5) || review.length < 10) {
      return reply_({ ok: false, error: 'invalid' });
    }

    var tz = Session.getScriptTimeZone();
    var now = new Date();
    var date = Utilities.formatDate(now, tz, 'yyyy.MM.dd');
    var submitted = Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm z');

    var fields = [
      ['Submitted', submitted],
      ['Name', name],
      ['Email', email],
      ['Role', clean_(p.role, 200)],
      ['School', clean_(p.school, 300)],
      ['Rating', rating + ' out of 5'],
      ['May publish with name and role', p.permission === 'yes' ? 'Yes' : 'No'],
      ['Review', review]
    ];

    var lines = [];
    var headers = [];
    var values = [];
    for (var j = 0; j < fields.length; j++) {
      lines.push(fields[j][0] + ': ' + (fields[j][1] || '(left blank)'));
      headers.push(csvCell_(fields[j][0]));
      values.push(csvCell_(fields[j][1]));
    }

    var body = 'New review of The Liturgical Classroom from the website.\n\n' + lines.join('\n') +
      '\n\nReply to this email to thank ' + name + ' directly.';
    // The leading \uFEFF mark tells Excel the file is UTF-8, so accented names show correctly.
    var csv = '\uFEFF' + headers.join(',') + '\r\n' + values.join(',') + '\r\n';

    MailApp.sendEmail({
      to: TO,
      subject: date + ', ' + SUBJECT,
      body: body,
      replyTo: email,
      name: 'The Liturgical Classroom website',
      attachments: [Utilities.newBlob(csv, 'text/csv', date + ' Book Review.csv')]
    });
    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: 'server' });
  }
}

function clean_(v, max) {
  return String(v || '').replace(/\r\n?/g, '\n').replace(/^\s+|\s+$/g, '').slice(0, max);
}

// Quote every cell, and stop spreadsheet apps treating typed text as a formula.
function csvCell_(v) {
  var s = String(v || '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
