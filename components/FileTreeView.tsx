import React, { useState, useMemo } from 'react';
import type { GeneratedFile } from '../types';
import { FolderIcon } from './icons/FolderIcon';
import { FileIcon } from './icons/FileIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';

// Define the structure for our file tree nodes
interface FileNode {
  type: 'file';
  file: GeneratedFile;
  index: number;
}
interface FolderNode {
  type: 'folder';
  children: { [key: string]: FileNode | FolderNode };
}
type Tree = { [key: string]: FileNode | FolderNode };

// Helper function to convert the flat file list into a nested tree structure
const buildFileTree = (files: GeneratedFile[]): Tree => {
  const tree: Tree = {};

  files.forEach((file, index) => {
    const pathParts = file.fileName.split('/');
    let currentLevel: any = tree;

    pathParts.forEach((part, i) => {
      if (i === pathParts.length - 1) {
        // It's a file
        currentLevel[part] = { type: 'file', file, index };
      } else {
        // It's a directory
        if (!currentLevel[part]) {
          currentLevel[part] = { type: 'folder', children: {} };
        }
        currentLevel = currentLevel[part].children;
      }
    });
  });

  return tree;
};

// --- Recursive Tree Rendering Components ---

interface TreeNodeProps {
  name: string;
  node: FileNode | FolderNode;
  activeFileIndex: number;
  onFileSelect: (index: number) => void;
  level: number;
}

const TreeNode: React.FC<TreeNodeProps> = ({ name, node, activeFileIndex, onFileSelect, level }) => {
  if (node.type === 'folder') {
    return <FolderView name={name} node={node} activeFileIndex={activeFileIndex} onFileSelect={onFileSelect} level={level} />;
  }
  return <FileView name={name} node={node} activeFileIndex={activeFileIndex} onFileSelect={onFileSelect} level={level} />;
};


interface FolderViewProps extends TreeNodeProps {
    node: FolderNode;
}

const FolderView: React.FC<FolderViewProps> = ({ name, node, activeFileIndex, onFileSelect, level }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center text-left px-2 py-1.5 rounded-md text-gray-300 hover:bg-gray-700/50"
                style={{ paddingLeft: `${level * 1 + 0.5}rem` }}
            >
                <ChevronDownIcon className={`h-4 w-4 mr-2 text-gray-500 transition-transform ${isOpen ? 'rotate-0' : '-rotate-90'}`} />
                <FolderIcon className="h-5 w-5 mr-2 text-indigo-400" />
                <span className="font-medium text-sm">{name}</span>
            </button>
            {isOpen && (
                <div>
                    {Object.entries(node.children)
                        .sort(([aName, aNode], [bName, bNode]) => {
                            if (aNode.type !== bNode.type) return aNode.type === 'folder' ? -1 : 1;
                            return aName.localeCompare(bName);
                        })
                        .map(([childName, childNode]) => (
                            <TreeNode
                                key={childName}
                                name={childName}
                                node={childNode}
                                activeFileIndex={activeFileIndex}
                                onFileSelect={onFileSelect}
                                level={level + 1}
                            />
                        ))}
                </div>
            )}
        </div>
    );
};

interface FileViewProps extends TreeNodeProps {
    node: FileNode;
}

const FileView: React.FC<FileViewProps> = ({ name, node, activeFileIndex, onFileSelect, level }) => {
    const isActive = node.index === activeFileIndex;

    return (
        <button
            onClick={() => onFileSelect(node.index)}
            className={`w-full flex items-center text-left px-2 py-1.5 rounded-md transition-colors ${
                isActive ? 'bg-indigo-600/50 text-white' : 'text-gray-400 hover:bg-gray-700/50'
            }`}
            style={{ paddingLeft: `${level * 1 + 0.5}rem` }}
        >
            <FileIcon className="h-5 w-5 mr-2 text-gray-500" />
            <span className="text-sm">{name}</span>
        </button>
    );
};


// --- Main Exported Component ---

interface FileTreeViewProps {
  files: GeneratedFile[];
  activeFileIndex: number;
  onFileSelect: (index: number) => void;
}

export const FileTreeView: React.FC<FileTreeViewProps> = ({ files, activeFileIndex, onFileSelect }) => {
  const fileTree = useMemo(() => buildFileTree(files), [files]);

  return (
    <nav className="space-y-1">
      {Object.entries(fileTree)
        .sort(([aName, aNode], [bName, bNode]) => {
            if (aNode.type !== bNode.type) return aNode.type === 'folder' ? -1 : 1;
            return aName.localeCompare(bName);
        })
        .map(([name, node]) => (
        <TreeNode
          key={name}
          name={name}
          node={node}
          activeFileIndex={activeFileIndex}
          onFileSelect={onFileSelect}
          level={0}
        />
      ))}
    </nav>
  );
};
