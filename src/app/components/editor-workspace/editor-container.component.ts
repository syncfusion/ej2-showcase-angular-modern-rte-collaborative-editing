import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ToolbarModule } from '@syncfusion/ej2-angular-navigations';
import { DropDownButtonModule, MenuEventArgs } from '@syncfusion/ej2-angular-splitbuttons';
import { RichTextEditorUIComponent, RichTextEditorUIModule } from '@syncfusion/ej2-angular-richtexteditor-ui';
import {
  RichTextEditorUIModel,
  trackChangesExtension,
  collaborationExtension,
  versionHistoryExtension,
  standardExtension,
  commentsExtension,
  RemoteVersionHistoryStorage,
  OfflineQueueVersionHistoryStorage,
  ToolbarItem
} from '@syncfusion/ej2-richtexteditor-ui';
import { ConnectionStatusComponent } from '../common/connection-status.component';
import { CollaborationOptionComponent } from '../toolbar/collaboration-option.component';
import { User } from '../../utils/mock-data';
import { CollaborationAdapter } from '../../services/collaboration.service';

const BASE_URL: string = 'https://blazor.syncfusion.com/services/release';

/**
 * Editor container with the collaboration toolbar and the Modern RichTextEditorUI
 */
@Component({
  selector: 'app-editor-container',
  standalone: true,
  imports: [
    ToolbarModule,
    DropDownButtonModule,
    RichTextEditorUIModule,
    ConnectionStatusComponent,
    CollaborationOptionComponent
  ],
  templateUrl: './editor-container.component.html',
  styleUrls: ['./editor-container.component.css']
})
export class EditorContainerComponent implements OnInit {
  @Input() roomId: string = '';
  @Input() isConnected: boolean = false;
  @Input() currentUser!: User;
  @Input() adapter!: CollaborationAdapter;
  /** Initial HTML for a brand-new empty room; omitted when peers already have content. */
  @Input() seedHtml?: string;

  @ViewChild('editor') editor!: RichTextEditorUIComponent;

  editorSettings!: RichTextEditorUIModel;

  ngOnInit(): void {
    // The collaboration extension reads these settings. The Y.XmlFragment is the source of truth.
    const user: User = this.currentUser;
    const adapter: CollaborationAdapter = this.adapter;

    this.editorSettings = {
      height: '500px',
      extensions: [
        standardExtension,
        trackChangesExtension,
        commentsExtension,
        versionHistoryExtension,
        collaborationExtension,
      ],
      collaborationSettings: {
        yjs: adapter.yRuntime as never,
        fragment: adapter.yXmlFragment as never,
        awareness: adapter.awareness as never,
        cursor: {
          user: {
            id: user.id,
            user: user.user,
            avatarBgColor: user.avatarBgColor,
            name: user.user,
            color: user.avatarBgColor
          }
        },
        comments: true
      },
      commentSettings: {
        documentId: this.roomId,
        user: {
          id: user.id,
          name: user.user,
          color: user.avatarBgColor
        }
      },
      trackChangesSettings: {
        user: {
          id: user.id,
          name: user.user,
          color: user.avatarBgColor
        }
      },
      versionHistorySettings: {
        storage: new OfflineQueueVersionHistoryStorage({
          remote: new RemoteVersionHistoryStorage({ baseUrl: BASE_URL + '/api/RichTextEditor/VersionHistory' })
        }),
        documentId: this.roomId,
        user: {
          id: user.id,
          name: user.user
        },
        // In collaboration one elected client writes the automatic versions.
        autoSnapshot: { enable: true, debounceMs: 3000 },
        retention: { enable: true, maxCount: 50 },
        backupBeforeRestore: true
      },
      // Seed content for a brand-new empty room; an existing room ignores it.
      ...(this.seedHtml ? { value: this.seedHtml, valueFormat: 'html' as const } : {}),
      toolbarSettings: {
        items: ['Undo', 'Redo', '|', 'Bold', 'Italic', 'Underline', 'Strikethrough', 'InlineCode', '|',
          'Link', 'Image', 'Table', 'CodeBlock', 'HorizontalLine', 'Quote', '|', 'Formats', 'Alignment', 'Callout', '|',
          'BulletFormatList', 'NumberFormatList', 'Checklist', '|', 'Outdent', 'Indent', '|',
          'FontColor', 'BackgroundColor', 'FontName', 'FontSize', '|', 'LowerCase', 'UpperCase', '|',
          'Superscript', 'Subscript', '|', 'ClearFormat', '|', 'AddComment', 'ViewComments', 'TrackChanges', 'VersionHistory'] as ToolbarItem[]
      },
      quickToolbarSettings: {
        text: ['Bold', 'Italic', 'Underline', 'Strikethrough', 'BackgroundColor', 'FontColor', '|',
          'Formats', '|', 'Link', 'Table', 'Image', 'ClearFormat']
      },
      placeholder: 'Type something...'
    };
  }

  handleExport(args: MenuEventArgs): void {
    if (!this.editor || !args.item?.text) {
      return;
    }

    const selected: string = args.item.text.toLowerCase();
    const format: string = selected.includes('json') ? 'json' :
      (selected.includes('markdown') ? 'markdown' : 'html');

    try {
      if (format === 'json') {
        const data: unknown = this.editor.getDocument();
        const blob: Blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        this.downloadFile(blob, `editor-${Date.now()}.json`);
      } else if (format === 'html') {
        const htmlData: string = this.editor.getHtml();
        const blob: Blob = new Blob([htmlData], { type: 'text/html' });
        this.downloadFile(blob, `editor-${Date.now()}.html`);
      } else if (format === 'markdown') {
        // RichTextEditorUI serializes Markdown through `valueFormat` + `save()`
        this.editor.valueFormat = 'markdown';
        this.editor.save();
        const markdownContent: string = String(this.editor.value ?? '');
        const blob: Blob = new Blob([markdownContent || ''], { type: 'text/markdown;charset=utf-8' });
        this.downloadFile(blob, `editor-${Date.now()}.md`);
      }
    } catch (error: unknown) {
      console.error('Export failed:', error);
    }
  }

  private downloadFile(blob: Blob, filename: string): void {
    const url: string = URL.createObjectURL(blob);
    const link: HTMLAnchorElement = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
