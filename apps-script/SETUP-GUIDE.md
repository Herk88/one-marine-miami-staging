# One Marine CRM — Google Sheets + Apps Script 30-Second Setup

This replaces blocked Google Forms POSTs with a real **Google Sheet CRM + Funnel Tracker** inside your own Google Drive (`thelightbox305@gmail.com`).

## Step-by-Step Activation (EN)
1. Open **One Marine CRM — Master Sheet** inside Google Drive (`One Marine Miami / One Marine CRM`). *(If opened as CSV, click **File → Save as Google Sheets** once.)*
2. Click **Extensions → Apps Script** in the top menu.
3. Delete any sample `myFunction` code, paste the full contents of **`Code.gs`** (included in this Drive folder), and save (`Ctrl + S`).
4. In the Apps Script toolbar, select `setupSheets` and click **Run** once (authorize permissions when prompted — it automatically builds all 4 tabs: `Leads & Charters`, `Funnel & Clicks`, `Post-Charter Feedback`, and `Dashboard` with the 3 `[TEST]` demo leads).
5. Click **Deploy → New deployment → Type: Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - Click **Deploy** and copy the Web App URL (`https://script.google.com/macros/s/.../exec`).
6. Open your live CRM page (`https://herk88.github.io/one-marine-miami-staging/crm.html`), paste that `/exec` URL into the **Google Sheet Endpoint** bar, and click **Save & Connect** (or share `?crm=YOUR_EXEC_URL` once on mobile to save it automatically, or send it to me to bake directly into `src/lib/crmClient.js` as `DEFAULT_CRM_ENDPOINT`).

---

## Activación en 30 Segundos (ES)
1. Abre **One Marine CRM — Master Sheet** en Google Drive (`One Marine Miami / One Marine CRM`). *(Si abre como CSV, haz clic en **Archivo → Guardar como Hoja de cálculo de Google**.)*
2. Ve a **Extensiones → Apps Script**.
3. Pega todo el código de **`Code.gs`** y guarda (`Ctrl + S`).
4. Ejecuta la función `setupSheets` una vez y autoriza permisos (creará las 4 pestañas `Leads & Charters`, `Funnel & Clicks`, `Post-Charter Feedback` y `Dashboard`).
5. Haz clic en **Implementar → Nueva implementación → Tipo: Aplicación web**:
   - **Ejecutar como:** `Yo`
   - **Quién tiene acceso:** `Cualquier usuario`
   - Copia la URL final (`/exec`) y pégala en la barra superior de `crm.html` (**Google Sheet Endpoint → Save & Connect**).
