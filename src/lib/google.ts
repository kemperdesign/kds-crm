
declare const google: any;

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/calendar.events'
].join(' ');

let accessToken: string | null = null;
let tokenExpiry: number = 0;

export const getAccessToken = (): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Check if we have a valid cached token
    if (accessToken && Date.now() < tokenExpiry) {
      return resolve(accessToken);
    }

    try {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: (response: any) => {
          if (response.access_token) {
            accessToken = response.access_token;
            // Set expiry to now + expires_in (usually 3600s) - buffer (60s)
            tokenExpiry = Date.now() + (response.expires_in * 1000) - 60000;
            resolve(accessToken);
          } else {
            reject(new Error('Failed to get access token: ' + (response.error || 'Unknown error')));
          }
        },
      });
      client.requestAccessToken();
    } catch (error) {
      reject(error);
    }
  });
};

export const createCalendarEvent = async (event: {
  summary: string;
  description: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
}) => {
  const token = await getAccessToken();
  const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Calendar API error: ${error.error?.message || 'Unknown error'}`);
  }

  return response.json();
};

export const syncToSheets = async (leads: any[]) => {
  const token = await getAccessToken();
  
  // 1. Create a new spreadsheet
  const createResponse = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: `CRM_LEAD_EXPORT_${new Date().toISOString().split('T')[0]}`
      }
    }),
  });

  if (!createResponse.ok) {
    throw new Error('Failed to create spreadsheet');
  }

  const spreadsheet = await createResponse.json();
  const spreadsheetId = spreadsheet.spreadsheetId;

  // 2. Prepare grid data
  const values = [
    ['Name', 'Email', 'Phone', 'Company', 'Source', 'Value', 'Status', 'Notes', 'Created At'],
    ...leads.map(l => [
      l.name || '',
      l.email || '',
      l.phone || '',
      l.company || '',
      l.source || '',
      l.value || 0,
      l.status || '',
      l.notes || '',
      l.createdAt?.toDate ? l.createdAt.toDate().toISOString() : ''
    ])
  ];

  // 3. Update values
  const updateResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=RAW`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values: values
    }),
  });

  if (!updateResponse.ok) {
    throw new Error('Failed to sync data to sheet');
  }

  return { spreadsheetId, url: `https://docs.google.com/spreadsheets/d/${spreadsheetId}` };
};
