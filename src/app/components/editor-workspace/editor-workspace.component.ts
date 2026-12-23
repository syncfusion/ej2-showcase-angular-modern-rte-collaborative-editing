import { Component, Input } from '@angular/core';
import { EditorContainerComponent } from './editor-container.component';
import { User } from '../../utils/mock-data';
import { CollaborationAdapter } from '../../services/collaboration.service';

/**
 * Main editor workspace component
 */
@Component({
  selector: 'app-editor-workspace',
  standalone: true,
  imports: [EditorContainerComponent],
  templateUrl: './editor-workspace.component.html',
  styleUrls: ['./editor-workspace.component.css']
})
export class EditorWorkspaceComponent {
  @Input() roomId: string = '';
  @Input() isConnected: boolean = false;
  @Input() currentUser!: User;
  @Input() adapter!: CollaborationAdapter;
  @Input() seedHtml?: string;
}
