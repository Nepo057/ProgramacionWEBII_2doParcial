import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
<<<<<<< HEAD
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { authInterceptor } from './services/auth.interceptor';
=======
import { provideHttpClient, withFetch } from '@angular/common/http';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), provideClientHydration(withEventReplay()),
<<<<<<< HEAD
    provideHttpClient(withInterceptors([authInterceptor]))
=======
    provideHttpClient(withFetch())
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
  ]
};
