const service = require('./service');
const { requireBodyObject, validateUrl, validateAlias } = require('./validation');

// Додаємо до відповіді повну коротку адресу, яку формує сервер на основі хоста запиту
function withShortUrl(link, req) {
  return { ...link, shortUrl: `${req.protocol}://${req.get('host')}/${link.code}` };
}

// Реєструємо маршрути. Порядок важливий: /api/... має бути раніше за /:code.
function registerRoutes(app) {
  app.get('/api/links', async (req, res) => {
    const links = await service.listLinks();
    res.status(200).json(links.map((link) => withShortUrl(link, req)));
  });

  app.post('/api/links', async (req, res) => {
    const body = requireBodyObject(req.body);
    const originalUrl = validateUrl(body.url);
    const alias = validateAlias(body.alias);

    const link = await service.createLink(originalUrl, alias);
    res
      .status(201)
      .location(`/api/links/${link.code}`)
      .json(withShortUrl(link, req));
  });

  app.get('/api/links/:code', async (req, res) => {
    const link = await service.getLink(req.params.code);
    res.status(200).json(withShortUrl(link, req));
  });

  app.put('/api/links/:code', async (req, res) => {
    const body = requireBodyObject(req.body);
    const originalUrl = validateUrl(body.url);

    const link = await service.updateLink(req.params.code, originalUrl);
    res.status(200).json(withShortUrl(link, req));
  });

  app.delete('/api/links/:code', async (req, res) => {
    await service.deleteLink(req.params.code);
    res.status(204).end();
  });

  // Редирект. Має бути останнім маршрутом, бо ловить будь-який одиничний сегмент шляху.
  app.get('/:code', async (req, res) => {
    const originalUrl = await service.registerClick(req.params.code);
    res.redirect(302, originalUrl);
  });
}

module.exports = { registerRoutes };
