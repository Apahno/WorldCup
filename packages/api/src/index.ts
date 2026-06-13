// Handler factory
export { createHandler } from './middleware/handler-factory';
export type { HttpContext, HandlerConfig } from './middleware/handler-factory';

// Routes
export * as matchRoutes from './routes/matches';
export * as predictionRoutes from './routes/predictions';
export * as teamRoutes from './routes/teams';
export * as voteRoutes from './routes/votes';
export * as standingRoutes from './routes/standings';

// Services
export { generateAllPredictions, refreshCommunityPrediction } from './services/prediction.service';
export { fetchMatches, syncMatchesToDB, rebuildStandings } from './services/data-fetch.service';
