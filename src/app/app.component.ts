import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebsocketProvider } from 'y-websocket';
import * as Y from 'yjs';

import { HeaderComponent } from './components/header/header.component';
import { HeroComponent } from './components/hero/hero.component';
import { LoadingSpinnerComponent } from './components/common/loading-spinner.component';
import { EditorWorkspaceComponent } from './components/editor-workspace/editor-workspace.component';

import { getOrCreateRoomId } from './utils/room-id-generator';
import { getCurrentUser } from './services/user.service';
import { DEFAULT_EDITOR_HTML, User } from './utils/mock-data';
import * as Collaboration from './services/collaboration.service';
import type { CollaborationAdapter } from './services/collaboration.service';
import type { StatusHandle } from './services/collaboration.service';
import type { CollaborationHandle } from './services/collaboration.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    HeroComponent,
    LoadingSpinnerComponent,
    EditorWorkspaceComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  roomId: string = '';
  currentUser!: User;
  adapter: CollaborationAdapter | null = null;
  seedHtml: string | undefined;
  isConnected: boolean = false;
  isReady: boolean = false;

  private collaboration: CollaborationHandle | null = null;
  private statusHandle: StatusHandle | null = null;
  private provider: WebsocketProvider | null = null;
  private hashChangeListener: (() => void) | null = null;

  ngOnInit(): void {
    this.roomId = getOrCreateRoomId();
    this.currentUser = getCurrentUser();

    this.collaboration = Collaboration.init(this.roomId, (_ydoc: Y.Doc, provider: WebsocketProvider, adapter: CollaborationAdapter): void => {
      // Seed only a brand-new empty room; existing rooms load from peers.
      this.seedHtml = adapter.yXmlFragment.length === 0 ? DEFAULT_EDITOR_HTML : undefined;
      this.adapter = adapter;
      this.provider = provider;
      this.isConnected = Collaboration.getConnectionStatus(provider);
      this.isReady = true;

      this.statusHandle = Collaboration.onStatusChange(provider, (connected: boolean): void => {
        this.isConnected = connected;
      });

      // Reload when the room changes via the URL hash
      this.hashChangeListener = (): void => {
        const newRoomId: string = getOrCreateRoomId();
        if (newRoomId && newRoomId !== this.roomId) {
          window.location.reload();
        }
      };
      window.addEventListener('hashchange', this.hashChangeListener);
    });
  }

  ngOnDestroy(): void {
    if (this.hashChangeListener) {
      window.removeEventListener('hashchange', this.hashChangeListener);
    }
    this.statusHandle?.destroy();
    this.collaboration?.destroy();
  }
}
