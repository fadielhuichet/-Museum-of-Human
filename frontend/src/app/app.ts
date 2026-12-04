import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar.component';
import { FooterComponent } from './shared/footer.component';
import { AiCuratorDrawerComponent } from './shared/ai-curator-drawer.component';
import { AiDetectiveChatComponent } from './shared/ai-detective-chat.component';
import { AuthService } from './core/auth.service';
import { ToastService } from './core/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, AiCuratorDrawerComponent, AiDetectiveChatComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly auth = inject(AuthService);
  readonly toast = inject(ToastService);

  ngOnInit() {
    this.auth.refreshMe();
  }
}
