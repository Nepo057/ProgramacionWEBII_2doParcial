import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Product } from '../../../models/producto.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './producto.component.html',
  styleUrl: './producto.component.css',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() add = new EventEmitter<Product>();
<<<<<<< HEAD
  @Output() buyNow = new EventEmitter<Product>();
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
  readonly fallbackImageUrl =
    'https://commons.wikimedia.org/wiki/Special:FilePath/Engine_oil_filter.JPG';

  onAdd() {
    this.add.emit(this.product);
  }

<<<<<<< HEAD
  onBuyNow() {
    this.buyNow.emit(this.product);
  }

=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
  onImageError(event: Event) {
    const image = event.target as HTMLImageElement;
    image.src = this.fallbackImageUrl;
  }
}
