/**
 * One Marine CRM — Google Sheets + Apps Script Web App Backend
 * Paste into Extensions > Apps Script inside your "One Marine CRM — Master Sheet" Google Sheet.
 * Run `setupSheets()` once to format all 4 tabs & live formulas, then Deploy > New deployment > Web app (Anyone).
 */

var ALERT_EMAIL = 'thelightbox305@gmail.com';
var PIPELINE_STATUSES = ['New Lead', 'Quoted', 'Deposit Sent', 'Confirmed', 'Completed', 'Review Sent', 'Lost'];

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Leads & Charters tab
  var leads = ss.getSheetByName('Leads & Charters') || ss.insertSheet('Leads & Charters');
  var leadHeaders = [
    'Timestamp', 'Lead ID', 'Status', 'Source', 'Occasion',
    'Guest Name', 'Phone', 'Email', 'Yacht', 'Marina',
    'Duration', 'Date', 'Start Time', 'Guests', 'Add-Ons',
    'Catering', 'Estimated Total', 'Notes', 'Language'
  ];
  formatHeaderRow_(leads, leadHeaders);
  var statusRule = SpreadsheetApp.newDataValidation().requireValueInList(PIPELINE_STATUSES, true).build();
  leads.getRange(2, 3, 500, 1).setDataValidation(statusRule);
  if (leads.getLastRow() <= 1) {
    leads.getRange(2, 1, 3, leadHeaders.length).setValues([
      ['2026-12-10T15:30:00.000Z', 'OMM-TEST-001', 'New Lead', 'birthdays.html', 'Birthday Charter', '[TEST] Sofia Martinez', '+1 305 555 0141', 'test.sofia@example.com', '65FT Azimut Lchaim', 'Miami Beach Marina', '6h', '2026-12-19', '14:00', 11, 'Floating Pool, DJ & Sound', '2x Charcuterie Board', 3850, '[TEST SCENARIO] 30th birthday sunset cruise.', 'en'],
      ['2026-12-09T18:15:00.000Z', 'OMM-TEST-002', 'Quoted', 'corporate-events.html', 'Corporate Event', '[TEST] Marcus Chen', '+1 305 555 0188', 'test.marcus@example.com', '105FT Dominator Senay', 'Miami Beach Marina', '8h', '2026-12-22', '11:00', 13, 'Mercedes Sprinter, Water Slide', '3x Shrimp Cocktail', 8950, '[TEST SCENARIO] Client entertainment charter.', 'en'],
      ['2026-12-07T22:00:00.000Z', 'OMM-TEST-003', 'Completed', 'proposals.html', 'Sunset Proposal', '[TEST] Elena & David Rossi', '+1 786 555 0194', 'test.rossi@example.com', '50FT Sea Ray', 'Sea Isle Marina', '4h', '2026-12-06', '15:30', 2, 'Live Saxophone, Decor', 'None', 1349, '[TEST SCENARIO] Proposal charter completed.', 'es']
    ]);
  }

  // 2. Funnel & Clicks tab
  var events = ss.getSheetByName('Funnel & Clicks') || ss.insertSheet('Funnel & Clicks');
  formatHeaderRow_(events, ['Timestamp', 'Session ID', 'Event Type', 'Page', 'Yacht', 'Label', 'Language', 'Meta']);

  // 3. Post-Charter Feedback tab
  var feedback = ss.getSheetByName('Post-Charter Feedback') || ss.insertSheet('Post-Charter Feedback');
  formatHeaderRow_(feedback, ['Timestamp', 'Rating', 'Status', 'Guest', 'Yacht', 'Occasion', 'Email', 'Phone', 'Message', 'Language']);

  // 4. Live Dashboard tab
  var dash = ss.getSheetByName('Dashboard') || ss.insertSheet('Dashboard');
  dash.clear();
  dash.getRange('A1:B1').setValues([['One Marine CRM — Live Funnel Dashboard', 'Value']])
    .setBackground('#F0EEE9').setFontColor('#1C1917').setFontWeight('bold');
  dash.getRange('A2:B8').setValues([
    ['Total Charter Leads', "=COUNTA('Leads & Charters'!A2:A)"],
    ['Total Pipeline Value ($)', "=SUM('Leads & Charters'!Q2:Q)"],
    ['Website Page Views', "=COUNTIF('Funnel & Clicks'!C:C,\"page_view\")"],
    ['Builder & Customize Actions', "=COUNTIF('Funnel & Clicks'!C:C,\"cart_drawer_open\")+COUNTIF('Funnel & Clicks'!C:C,\"vessel_customize\")+COUNTIF('Funnel & Clicks'!C:C,\"quick_finder_search\")"],
    ['WhatsApp Clicks', "=COUNTIF('Funnel & Clicks'!C:C,\"whatsapp_click\")"],
    ['Phone Call Clicks', "=COUNTIF('Funnel & Clicks'!C:C,\"phone_click\")"],
    ['Average Post-Charter Rating', "=IFERROR(AVERAGE('Post-Charter Feedback'!B2:B),5.0)"]
  ]);
  dash.setColumnWidth(1, 260);
  dash.setColumnWidth(2, 160);
}

function formatHeaderRow_(sheet, headers) {
  sheet.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setBackground('#F0EEE9')
    .setFontColor('#1C1917')
    .setFontWeight('bold');
  sheet.setFrozenRows(1);
}

function safeSheetText_(val) {
  var s = String(val || '');
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss.getSheetByName('Leads & Charters')) setupSheets();

    var kind = data.kind || 'lead';
    if (kind === 'event') {
      ss.getSheetByName('Funnel & Clicks').appendRow([
        data.timestamp || new Date().toISOString(),
        data.sessionId || '',
        data.eventType || '',
        data.page || '',
        data.vessel || '',
        data.label || '',
        data.language || 'en',
        data.meta || ''
      ]);
    } else if (kind === 'feedback') {
      ss.getSheetByName('Post-Charter Feedback').appendRow([
        data.timestamp || new Date().toISOString(),
        Number(data.rating) || 0,
        data.status || 'Open',
        safeSheetText_(data.guest),
        data.yacht || '',
        data.occasion || '',
        data.email || '',
        safeSheetText_(data.phone),
        safeSheetText_(data.message),
        data.language || 'en'
      ]);
      if (Number(data.rating) <= 3 && ALERT_EMAIL) {
        try {
          MailApp.sendEmail(
            ALERT_EMAIL,
            'One Marine Recovery Alert (' + data.rating + '★) — ' + (data.guest || 'Guest'),
            'Yacht: ' + (data.yacht || '-') + '\nGuest: ' + (data.guest || '-') + '\nPhone: ' + (data.phone || '-') + '\nMessage:\n' + (data.message || '')
          );
        } catch (err) {}
      }
    } else if (kind === 'status_update') {
      var leadsSheet = ss.getSheetByName('Leads & Charters');
      var rows = leadsSheet.getDataRange().getValues();
      for (var i = 1; i < rows.length; i++) {
        if (String(rows[i][1]) === String(data.leadId)) {
          leadsSheet.getRange(i + 1, 3).setValue(data.status || 'New Lead');
          break;
        }
      }
    } else {
      ss.getSheetByName('Leads & Charters').appendRow([
        data.timestamp || new Date().toISOString(),
        data.leadId || '',
        data.status || 'New Lead',
        data.sourcePage || '',
        data.occasion || '',
        safeSheetText_(data.name),
        safeSheetText_(data.phone),
        data.email || '',
        data.vessel || '',
        data.marina || '',
        data.duration || '',
        data.date || '',
        data.startTime || '',
        data.guests || '',
        data.addons || '',
        data.catering || '',
        Number(data.estimatedTotal) || 0,
        safeSheetText_(data.notes),
        data.language || 'en'
      ]);
      if (ALERT_EMAIL) {
        try {
          MailApp.sendEmail(
            ALERT_EMAIL,
            'New One Marine Lead: ' + (data.name || 'Guest') + ' — ' + (data.vessel || 'Charter'),
            'Guest: ' + (data.name || '-') + '\nPhone: ' + (data.phone || '-') + '\nEmail: ' + (data.email || '-') + '\nYacht: ' + (data.vessel || '-') + '\nDate: ' + (data.date || '-') + ' ' + (data.startTime || '') + '\nEstimated Total: $' + (data.estimatedTotal || 0) + '\nNotes: ' + (data.notes || '-')
          );
        } catch (err2) {}
      }
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true, kind: kind }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss.getSheetByName('Leads & Charters')) setupSheets();

    var readTab = function (tabName, mapper) {
      var sh = ss.getSheetByName(tabName);
      if (!sh || sh.getLastRow() <= 1) return [];
      var vals = sh.getDataRange().getValues();
      var out = [];
      for (var i = 1; i < vals.length; i++) out.push(mapper(vals[i]));
      return out.reverse();
    };

    var leads = readTab('Leads & Charters', function (r) {
      return {
        timestamp: r[0], leadId: r[1], status: r[2], sourcePage: r[3], occasion: r[4],
        name: r[5], phone: r[6], email: r[7], vessel: r[8], marina: r[9],
        duration: r[10], date: r[11], startTime: r[12], guests: r[13], addons: r[14],
        catering: r[15], estimatedTotal: Number(r[16]) || 0, notes: r[17], language: r[18],
        isTest: String(r[5]).indexOf('[TEST]') >= 0 || String(r[17]).indexOf('[TEST]') >= 0
      };
    });

    var events = readTab('Funnel & Clicks', function (r) {
      return {
        timestamp: r[0], sessionId: r[1], eventType: r[2], page: r[3],
        vessel: r[4], label: r[5], language: r[6], meta: r[7]
      };
    }).slice(0, 300);

    var feedback = readTab('Post-Charter Feedback', function (r) {
      return {
        timestamp: r[0], rating: Number(r[1]) || 0, status: r[2], guest: r[3],
        yacht: r[4], occasion: r[5], email: r[6], phone: r[7], message: r[8], language: r[9]
      };
    });

    return ContentService.createTextOutput(JSON.stringify({ ok: true, leads: leads, events: events, feedback: feedback }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
