import { Component, Input } from '@angular/core';
import { TextBoxModule } from '@syncfusion/ej2-angular-inputs';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import { getCollaborationUrl, copyToClipboard } from '../../utils/url-helpers';

/**
 * Collaboration URL field with a copy button
 */
@Component({
  selector: '[app-collaboration-option]',
  standalone: true,
  imports: [TextBoxModule, ButtonModule],
  templateUrl: './collaboration-option.component.html',
  styleUrls: ['./collaboration-option.component.css']
})
export class CollaborationOptionComponent {
  @Input() roomId: string = '';

  copied: boolean = false;
  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  get collaborationUrl(): string {
    return getCollaborationUrl(this.roomId);
  }

  async handleCopyLink(): Promise<void> {
    try {
      await copyToClipboard(this.collaborationUrl);
      this.copied = true;
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => {
        this.copied = false;
      }, 2000);
    } catch (err: unknown) {
      console.error('Failed to copy link:', err);
    }
  }
}
