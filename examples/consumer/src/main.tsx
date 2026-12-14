// How a project uses the foundation: import the stylesheet, import the design systems it wants, pick one with
// data-theme (here on <html>), and use the components. Everything below comes from the installed package.
import 'a2ui-component-foundation/styles.css';
import 'a2ui-component-foundation/themes/arka.css';
import 'a2ui-component-foundation/themes/midnight.css';
import { Alert, AlertTone, Card } from 'a2ui-component-foundation';
import { A2uiSurface, buildCatalog, createProcessor, type CatalogueDocument } from 'a2ui-component-foundation/a2ui';
import { createRoot } from 'react-dom/client';
// The project's own catalogue document (in a real project: the one its catalogue service published).
import document from './catalogue.json';

const catalog = buildCatalog(document as CatalogueDocument);
const processor = createProcessor(catalog);
processor.processMessages([
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'demo',
      catalogId: catalog.id,
      sendDataModel: false,
      dataModel: {},
      components: [
        {
          id: 'root',
          component: 'BarChart',
          title: 'Revenue by unit',
          unit: 'INR million',
          bars: [
            { label: 'North', value: '18' },
            { label: 'South', value: '14.25' },
          ],
        },
      ],
    },
  },
] as never);
const surface = processor.model.surfacesMap.get('demo');

const host = globalThis.document.getElementById('root');
if (host === null) throw new Error('missing #root');
createRoot(host).render(
  <Card>
    <Alert tone={AlertTone.Info}>Rendered from the installed package.</Alert>
    {surface ? <A2uiSurface surface={surface} /> : null}
  </Card>,
);
