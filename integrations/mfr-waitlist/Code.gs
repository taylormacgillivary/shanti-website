function doPost(event) {
  const reply = ok => ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
  const data = JSON.parse(event.postData.contents);
  if (typeof data.token !== 'string' || data.token.length !== 64) return reply(false);
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, data.token)
    .map(byte => ('0' + (byte & 255).toString(16)).slice(-2)).join('');
  if (digest !== '702f1fa506173753a8c5a040f370f1bae15020565b3d3e4c6fb1a9c80906c87e') return reply(false);

  const name = String(data.name || '').trim();
  const email = String(data.email || '').trim().toLowerCase();
  if (!name || name.length > 100 || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) return reply(false);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById('1ezj4QiW5YC4adYp_QM9pxKxE0G-jF9BIZ4ZpyXyqMj8').getSheetById(1808202840);
    const count = sheet.getLastRow();
    if (sheet.getRange(1, 1, 1, 2).getDisplayValues()[0].join('|') !== 'Name|Email') throw Error('Unexpected waitlist header');
    const found = count > 1 && sheet.getRange(2, 2, count - 1, 1).createTextFinder(email)
      .matchEntireCell(true).useRegularExpression(false).findNext();
    if (!found) {
      const row = [name, email].map(value => SpreadsheetApp.newRichTextValue().setText(value).build());
      sheet.getRange(count + 1, 1, 1, 2).setRichTextValues([row]);
      SpreadsheetApp.flush();
    }
    return reply(true);
  } finally {
    lock.releaseLock();
  }
}
