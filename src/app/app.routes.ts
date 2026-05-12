import { Routes } from '@angular/router';
import { CatalogoComponent } from './components/producto/catalogo/catalogo.component';
import { CarritoComponent } from './components/carrito/carrito.component';
import { CheckoutComponent } from './components/checkout/checkout.component';
<<<<<<< HEAD
import { ComprasComponent } from './components/compras/compras.component';
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';
import { VerifyEmailComponent } from './components/auth/verify-email.component';
import { authGuard, guestGuard } from './services/auth.guard';

export const routes: Routes = [
    { path: '', component: CatalogoComponent },
    { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
    { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },
    { path: 'verificar-correo', component: VerifyEmailComponent, canActivate: [guestGuard] },
    { path: 'carrito', component: CarritoComponent, canActivate: [authGuard] },
    { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
    { path: 'compras', component: ComprasComponent, canActivate: [authGuard] },
    { path: '**', redirectTo: '' },
=======

export const routes: Routes = [
    {path: '',component: CatalogoComponent},
    { path: 'carrito', component: CarritoComponent },
    { path: 'checkout', component: CheckoutComponent },
    {path: '**', redirectTo: ''},
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
];
